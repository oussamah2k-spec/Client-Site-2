import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
	browserLocalPersistence,
	browserSessionPersistence,
	createUserWithEmailAndPassword,
	signOut,
	setPersistence,
	signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { MAX_CARS } from "../utils/limits";
import { useAuth } from "../contexts/AuthContext";
import "../styles/App.css";

const ADMIN_EMAILS = [
	"bizzinecarsmohammed@gmail.com",
	"oussamah2k@gmail.com",
].map((email) => String(email || "").trim().toLowerCase());

function normalizeEmail(email) {
	return String(email || "").trim().toLowerCase();
}

function isAdminEmail(email) {
	return ADMIN_EMAILS.includes(normalizeEmail(email));
}

const initialForm = {
	email: "",
	password: "",
	confirmPassword: "",
	rememberMe: true,
};

function AuthSpinner() {
	return <span className="auth-spinner" aria-hidden="true" />;
}

function mapAuthError(errorCode) {
	switch (errorCode) {
		case "auth/invalid-credential":
		case "auth/wrong-password":
			return "Incorrect email or password.";
		case "auth/user-not-found":
			return "No account was found for that email address.";
		case "auth/network-request-failed":
			return "Network error. Check your connection and try again.";
		case "auth/email-already-in-use":
			return "An account with this email already exists.";
		case "auth/invalid-email":
			return "Enter a valid email address.";
		case "auth/weak-password":
			return "Password must be at least 6 characters.";
		case "auth/too-many-requests":
			return "Too many failed attempts. Try again in a few minutes.";
		default:
			return "Authentication failed. Please try again.";
	}
}

function Login() {
	const navigate = useNavigate();
	const { isAuthenticated, isAuthorizedAdmin, loading, error: authError } = useAuth();
	const [mode, setMode] = useState("login");
	const [form, setForm] = useState(initialForm);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState("");
	const [showPassword, setShowPassword] = useState(false);

	useEffect(() => {
		if (!loading && isAuthenticated && isAuthorizedAdmin) {
			navigate("/admin", { replace: true });
		}
	}, [isAuthenticated, isAuthorizedAdmin, loading, navigate]);

	useEffect(() => {
		if (authError) {
			setError(authError);
		}
	}, [authError]);

	const title = useMemo(() => {
		return mode === "login" ? "Sign in to your admin workspace" : "Create your secure admin account";
	}, [mode]);

	const handleChange = (event) => {
		const { name, type, checked, value } = event.target;
		setForm((current) => ({
			...current,
			[name]: type === "checkbox" ? checked : value,
		}));
	};

	const switchMode = (nextMode) => {
		setMode(nextMode);
		setError("");
		setForm((current) => ({
			...current,
			password: "",
			confirmPassword: "",
		}));
	};

	const persistSession = async () => {
		await setPersistence(
			auth,
			form.rememberMe ? browserLocalPersistence : browserSessionPersistence
		);
	};

	const ensureUserProfile = async (user) => {
		const now = Date.now();
		await setDoc(doc(db, "users", user.uid), {
			email: user.email || form.email.trim(),
			createdAt: now,
			updatedAt: now,
			plan: {
				type: "Free",
				productsLimit: MAX_CARS,
				createdAt: now,
			},
		});
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");

		const email = form.email.trim();
		const password = form.password.trim();

		if (!email || !password) {
			setError("Email and password are required.");
			return;
		}

		if (mode === "signup") {
			if (password.length < 6) {
				setError("Password must be at least 6 characters.");
				return;
			}

			if (password !== form.confirmPassword.trim()) {
				setError("Passwords do not match.");
				return;
			}
		}

		try {
			setSubmitting(true);
			await persistSession();

			if (mode === "login") {
				const credential = await signInWithEmailAndPassword(auth, email, password);
				const loggedInEmail = normalizeEmail(credential.user.email);
				if (!isAdminEmail(loggedInEmail)) {
					await signOut(auth);
					setError("This account is not authorized for admin access.");
					return;
				}
			} else {
				if (ADMIN_EMAILS.length > 0) {
					setError("Self-signup is disabled for this production admin.");
					return;
				}

				const credential = await createUserWithEmailAndPassword(auth, email, password);
				await ensureUserProfile(credential.user);
			}

			navigate("/admin", { replace: true });
		} catch (authError) {
			setError(mapAuthError(authError?.code));
		} finally {
			setSubmitting(false);
		}
	};

	if (loading) {
		return (
			<div className="auth-container auth-container-loading">
				<div className="session-loader-card panel">
					<div className="admin-spinner" aria-hidden="true" />
					<p>Checking your secure session...</p>
				</div>
			</div>
		);
	}

	return (
		<motion.main
			className="auth-container"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.4, ease: "easeOut" }}
		>
			<div className="auth-wrapper">
				<motion.div
					className="auth-card"
					initial={{ opacity: 0, y: 28 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
				>
					<header className="auth-header">
						<p className="eyebrow">Secure Admin Access</p>
						<h1>HotelPro Control Center</h1>
						<p className="auth-subtitle">{title}</p>
					</header>

					<div className="auth-tabs" role="tablist" aria-label="Authentication mode">
						<button
							type="button"
							role="tab"
							className={`auth-tab ${mode === "login" ? "active" : ""}`}
							onClick={() => switchMode("login")}
							aria-selected={mode === "login"}
						>
							Sign In
						</button>
						<button
							type="button"
							role="tab"
							className={`auth-tab ${mode === "signup" ? "active" : ""}`}
							onClick={() => switchMode("signup")}
							aria-selected={mode === "signup"}
						>
							Create Account
						</button>
					</div>

					{error ? <div className="auth-error">{error}</div> : null}

					<form className="auth-form" onSubmit={handleSubmit}>
						<div className="form-group">
							<label htmlFor="email">Email address</label>
							<input
								id="email"
								name="email"
								type="email"
								value={form.email}
								onChange={handleChange}
								placeholder="you@company.com"
								autoComplete="email"
								disabled={submitting}
								required
							/>
						</div>

						<div className="form-group">
							<label htmlFor="password">Password</label>
							<div className="password-field">
								<input
									id="password"
									name="password"
									type={showPassword ? "text" : "password"}
									value={form.password}
									onChange={handleChange}
									placeholder="Enter your password"
									autoComplete={mode === "login" ? "current-password" : "new-password"}
									disabled={submitting}
									required
								/>
								<button
									type="button"
									className="password-toggle"
									onClick={() => setShowPassword((current) => !current)}
									aria-label={showPassword ? "Hide password" : "Show password"}
									disabled={submitting}
								>
									{showPassword ? "Hide" : "Show"}
								</button>
							</div>
						</div>

						{mode === "signup" ? (
							<div className="form-group">
								<label htmlFor="confirmPassword">Confirm password</label>
								<input
									id="confirmPassword"
									name="confirmPassword"
									type={showPassword ? "text" : "password"}
									value={form.confirmPassword}
									onChange={handleChange}
									placeholder="Repeat your password"
									autoComplete="new-password"
									disabled={submitting}
									required
								/>
							</div>
						) : null}

						<label className="remember-row" htmlFor="rememberMe">
							<input
								id="rememberMe"
								name="rememberMe"
								type="checkbox"
								checked={form.rememberMe}
								onChange={handleChange}
								disabled={submitting}
							/>
							<span>Remember me on this device</span>
						</label>

						<motion.button
							type="submit"
							className="auth-btn primary-btn"
							disabled={submitting}
							whileHover={{ scale: 1.02 }}
							whileTap={{ scale: 0.97 }}
						>
							{submitting ? (
								<>
									<AuthSpinner />
									{mode === "login" ? "Signing in..." : "Creating account..."}
								</>
							) : mode === "login" ? (
								"Sign In"
							) : (
								"Create Account"
							)}
						</motion.button>
					</form>

					<footer className="auth-footer">
						<p className="demo-note">
							Use your Firebase Auth credentials. New accounts are created on the Free plan.
						</p>
					</footer>

					<section className="auth-features" aria-label="Security highlights">
						<p className="features-title">Included in this admin system</p>
						<ul>
							<li>Protected admin route with session restore on refresh</li>
							<li>User-scoped product data in Realtime Database</li>
							<li>Clear Firebase auth errors and loading states</li>
						</ul>
					</section>
					</motion.div>
			</div>
		</motion.main>
	);
}

export default Login;
