"use client";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import "@/styles/AuthModal.css";
import LazyLottie from "@/components/common/LazyLottie";
import { useDispatch, useSelector } from "react-redux";
import {
  loginUser,
  registerUser,
  clearError,
  googleLoginUser,
  clearRedirectPath,
  sendMobileOtp,
  verifyMobileOtpUser,
} from "@/redux/features/authSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const AuthModal = ({ isOpen, onClose, openOtp, openForgotPassword }: { isOpen: boolean; onClose: () => void; openOtp: (userId: number) => void; openForgotPassword?: () => void; }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loginMethod, setLoginMethod] = useState<"email" | "mobile">("mobile");
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { isLoading, error, token, registerSuccess, redirectPath } = useSelector((state: RootState) => state.auth);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");

  // Mobile OTP states
  const [mobile, setMobile] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  useEffect(() => {
    if (token) {
      onClose(); // Close modal on successful auth
    }
  }, [token, onClose]);

  // Preload Firebase as soon as the modal opens. A cold dynamic import can
  // take long enough for the browser to drop the click gesture, which makes
  // signInWithPopup fail with auth/popup-blocked.
  useEffect(() => {
    if (!isOpen) return;
    import("@/services/firebase");
    import("firebase/auth");
  }, [isOpen]);

  useEffect(() => {
    if (registerSuccess) {
      toast.success("Registration Successful! Please login.");
      setIsLogin(true);
    }
  }, [registerSuccess]);

  // Clear errors when toggling mode
  useEffect(() => {
    dispatch(clearError());
    // Reset fields
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setPhone("");
    setMobile("");
    setOtp("");
    setOtpSent(false);
  }, [isLogin, loginMethod, dispatch]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      const isEmail = email.includes("@");
      if (isEmail) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error("Please enter a valid email");
      } else {
        if (email.length !== 10) return toast.error("Please enter a valid 10-digit phone number");
      }

      dispatch(loginUser({ email }))
        .unwrap()
        .then((res: any) => {
          const requiresOtp = res?.otpRequired || res?.data?.otpRequired;
          const uid = res?.userId || res?.data?.userId || res?.user?.id || res?.data?.user?.id;

          if (requiresOtp) {
            openOtp(uid);
          }
        });
    } else {
      if (!name || !email || !password || !phone) return toast.error("Please fill all required fields");
      if (password !== confirmPassword) return toast.error("Passwords do not match");
      dispatch(registerUser({ name, email, password, phone, role_id: 3 }));
    }
  };

  const handleSendMobileOtp = () => {
    if (!/^\d{10}$/.test(mobile)) {
      return toast.error("Please enter a valid 10-digit mobile number");
    }

    dispatch(sendMobileOtp(mobile))
      .unwrap()
      .then(() => {
        setOtp("");
        setOtpSent(true);
        toast.success("OTP sent to your mobile number");
      })
      .catch((err: any) => {
        toast.error(err || "Failed to send OTP");
      });
  };

  const handleVerifyMobileOtp = () => {
    if (!/^\d{4,6}$/.test(otp)) {
      return toast.error("Enter the OTP sent to your mobile");
    }

    dispatch(verifyMobileOtpUser({ mobile, otp }))
      .unwrap()
      .then((res: any) => {
        toast.success("Login Successful!");

        const userObj = res?.user || res?.data?.user || res;
        const isNewUser =
          res?.is_new_user ||
          res?.data?.is_new_user ||
          !userObj?.name ||
          userObj?.name.trim() === "" ||
          !userObj?.email ||
          userObj?.email.trim() === "";

        if (isNewUser) {
          router.push("/my-account");
        } else if (redirectPath) {
          router.push(redirectPath);
          dispatch(clearRedirectPath());
        }

        onClose();
      })
      .catch((err: any) => {
        toast.error(err || "Invalid OTP");
      });
  };

  const handleGoogleLogin = () => {
    dispatch(googleLoginUser())
      .unwrap()
      .then((res: any) => {
        // Redirect flow: the page goes to Google now. The login finishes
        // in Navbar when Google sends the user back.
        if (!res) return;

        toast.success("Logged in successfully with Google!");
        
        const userObj = res?.user || res?.data?.user || res;
        const isNewUser = res?.is_new_user || res?.data?.is_new_user || !userObj?.name || userObj?.name.trim() === '' || !userObj?.email || userObj?.email.trim() === '';
        if (isNewUser) {
          router.push('/my-account');
        } else if (redirectPath) {
          router.push(redirectPath);
          dispatch(clearRedirectPath());
        }
        
        onClose();
      })
      .catch((err: any) => {
        toast.error(err || "Google Login failed");
      });
  };

  const isMobileLogin = isLogin && loginMethod === "mobile";

  return (
    <div className="auth-backdrop">
      <div className="auth-modal">
        {/* LEFT SIDE (Lottie Space) */}
        <div className="auth-left">
          <LazyLottie src="/lottie/shopping-cart.json" className="auth-lottie" />
        </div>

        {/* RIGHT SIDE */}
        <div className="auth-right">
          <button className="auth-close" onClick={onClose} disabled={isLoading}>×</button>

          <h2 className="auth-title">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>

          {isLogin && (
            <div className="auth-tabs" role="tablist" aria-label="Login method">
              <button
                type="button"
                role="tab"
                aria-selected={loginMethod === "mobile"}
                className={`auth-tab ${loginMethod === "mobile" ? "active" : ""}`}
                onClick={() => !isLoading && setLoginMethod("mobile")}
                disabled={isLoading}
              >
                Mobile OTP
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={loginMethod === "email"}
                className={`auth-tab ${loginMethod === "email" ? "active" : ""}`}
                onClick={() => !isLoading && setLoginMethod("email")}
                disabled={isLoading}
              >
                Email
              </button>
            </div>
          )}

          {error && <p style={{ color: "red", fontSize: "14px", marginBottom: "10px" }}>{error}</p>}

          {isMobileLogin ? (
            <form
              className="auth-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (otpSent) {
                  handleVerifyMobileOtp();
                } else {
                  handleSendMobileOtp();
                }
              }}
            >
              <input
                type="tel"
                inputMode="numeric"
                placeholder="Enter 10-digit mobile number"
                className="auth-input"
                value={mobile}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  if (val.length <= 10) {
                    setMobile(val);
                    if (otpSent) {
                      setOtpSent(false);
                      setOtp("");
                    }
                  }
                }}
                maxLength={10}
                disabled={otpSent || isLoading}
                required
              />

              {otpSent && (
                <>
                  <p className="auth-hint">Enter the OTP sent to {mobile}</p>
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="Enter OTP"
                    className="auth-input"
                    value={otp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      if (val.length <= 6) setOtp(val);
                    }}
                    maxLength={6}
                    autoFocus
                    required
                  />
                </>
              )}

              <button type="submit" className="auth-btn" disabled={isLoading}>
                {isLoading
                  ? "Processing..."
                  : otpSent
                  ? "Verify OTP & Login"
                  : "Send OTP"}
              </button>

              {otpSent && (
                <button
                  type="button"
                  className="auth-resend"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                  }}
                  disabled={isLoading}
                >
                  Change mobile number
                </button>
              )}
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              {!isLogin && (
                <input
                  type="text"
                  placeholder="Full Name"
                  className="auth-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              )}

              <input
                type="text"
                placeholder={isLogin ? "Enter your Email" : "Email"}
                className="auth-input"
                value={email}
                onChange={(e) => {
                  const val = e.target.value;
                  if (isLogin) {
                    // If it's pure numbers, limit to 10
                    if (/^\d*$/.test(val)) {
                      if (val.length <= 10) {
                        setEmail(val);
                      }
                    } else {
                      // If it contains any non-digit character (like letters for email), allow it
                      setEmail(val);
                    }
                  } else {
                    setEmail(val);
                  }
                }}
                required
              />

              {!isLogin && (
                <input
                  type="tel"
                  placeholder="Phone Number"
                  className="auth-input"
                  value={phone}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    if (val.length <= 10) {
                      setPhone(val);
                    }
                  }}
                  maxLength={10}
                  pattern="[0-9]{10}"
                  required
                />
              )}

              {!isLogin && (
                <input
                  type="password"
                  placeholder="Password"
                  className="auth-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              )}

              {!isLogin && (
                <input
                  type="password"
                  placeholder="Confirm Password"
                  className="auth-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              )}

              <button type="submit" className="auth-btn" disabled={isLoading}>
                {isLoading ? "Processing..." : isLogin ? "Login" : "Register"}
              </button>
            </form>
          )}

          {isLogin && !isMobileLogin && (
            <>
              <div className="auth-divider">or</div>
              <button
                type="button"
                className="google-btn"
                onClick={handleGoogleLogin}
                disabled={isLoading}
              >
                <Image src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" width={20} height={20} sizes="20px" className="google-icon" />
                Continue with Google
              </button>
            </>
          )}

          {/* TOGGLE */}
          {/* <p className="auth-toggle">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <span onClick={() => !isLoading && setIsLogin(!isLogin)} style={{ cursor: isLoading ? "not-allowed" : "pointer" }}>
              {isLogin ? " Register" : " Login"}
            </span>
          </p> */}
        </div>
      </div>
    </div>

  );
};


export default AuthModal;
