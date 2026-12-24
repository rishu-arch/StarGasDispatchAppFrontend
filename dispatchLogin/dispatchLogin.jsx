import { useRef } from "react";
import { useState } from "react";
import { updateDispatchFieldLogin } from "../Store/dispatchLoginSlice.js";
import { useSelector, useDispatch } from "react-redux";
import { toast } from 'react-toastify';
import { Link,useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Login } from "../Store/dispatchLoginSlice.js";
import { resetDispatchFormData } from "../Store/dispatchSignUpSlice.js";
const DispatchLogin = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const iconRef = useRef(null);
    const [emailValidationState, setEmailValidationState] = useState(null);
    const [passwordValidationState, setPasswordValidationState] = useState(null);
    const [forgotCoolDown, setForgotCoolDown] = useState(0);
    const userId = useSelector((state) => state.dispatchLogin.id)
    const formData = useSelector((state) => state.dispatchLogin)
     useEffect(() => {
        if (!userId) return
        navigate("/Dashboard", { replace: true })
    }, [userId, navigate])
    const formCheckValidation = () => {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
        const emailValue = formData.email ? formData.email : ""
        const passwordValue = formData.password ? formData.password : ""
        let isValid = true;
        if (emailValue === "") {
            setEmailValidationState("Email is required")
            isValid = false;
        }
        else if (!emailRegex.test(emailValue)) {
            setEmailValidationState("Email is invalid")
            isValid = false;
        }
        else if (emailRegex.test(emailValue) && emailValue.length > 35) {
            setEmailValidationState("length shouldnt be greater than 35 characters")
            isValid = false;
        }
        else if (emailRegex.test(emailValue)) {
            setEmailValidationState("")
        }
        if (passwordValue === "") {
            setPasswordValidationState("password is required")
            isValid = false;
        }
        else if (passwordValue.length < 8) {
            setPasswordValidationState("Password must be at least 8 characters");
            isValid=false;
        }
        else {
            setPasswordValidationState("")
        }
        return isValid;
    }
    useEffect(() => {
        const savedCoolDown = JSON.parse(localStorage.getItem("coolDownUntil") || "null")
        if (!savedCoolDown || !savedCoolDown.coolDownUntil) return
        const timer = setInterval(() => {
            const remaining = Math.max(0, Math.ceil((savedCoolDown.coolDownUntil - Date.now()) / 1000));
            setForgotCoolDown(remaining);
            if (remaining <= 0) {
                clearInterval(timer);
                localStorage.removeItem("coolDownUntil");
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [])
    const ResetPassword = () => {
        navigate("/ResetPassword")
    }
    const onChange = (e) => {
        const { name, value } = e.target;
        dispatch(updateDispatchFieldLogin({ field: name, value }))
    }
    const onSubmit = (e) => {
        e.preventDefault();
        const isValid = formCheckValidation();
        if (formData.loading) return
        if (isValid) {
            toast.promise(
                dispatch(Login(formData))
                    .unwrap()
                    .then(() => {
                        dispatch(resetDispatchFormData())
                        navigate("/Dashboard")
                    }),
                {
                    pending: 'checking Email And Password...',
                    success: `Logging In`,
                    error: {
                        render({ data }) {
                            return data?.message || "Wrong Credentials";
                        }
                    }
                }
            )
        }
    }   
    const passwordShow = () => {
        if (!inputRef.current || !iconRef.current) return;
        inputRef.current.type = inputRef.current.type === "text" ? "password" : "text"
        if (iconRef.current.classList.contains("fa-eye")) {
            iconRef.current.classList.remove("fa-solid")
            iconRef.current.classList.remove("fa-eye")
            iconRef.current.classList.add("fa")
            iconRef.current.classList.add("fa-eye-slash")
        }
        else if (iconRef.current.classList.contains("fa-eye-slash")) {
            iconRef.current.classList.remove("fa")
            iconRef.current.classList.remove("fa-eye-slash")
            iconRef.current.classList.add("fa-solid")
            iconRef.current.classList.add("fa-eye")
        }
    }
    return (
        <div className="container-fluid">
            <div className="container">
                <div className="d-flex justify-content-center vh-100 align-items-center">
                    <div className="shadow-lg p-5 form-bg">
                        <div className="d-flex justify-content-center">
                            <img src="https://starspecialgases.com/wp-content/uploads/2026/09/Star-Gases-Logo.png" className="logo"></img>
                        </div>
                        <form className="d-flex flex-column gap-4 mt-3" onSubmit={onSubmit}>
                            <div className="d-flex justify-content-center align-items-center gap-5">
                                <label className="control-label">
                                    Email
                                </label>
                                <input type="text" className="form-control" name="email" value={formData.email ? formData.email : ""} onChange={onChange}></input>
                            </div>
                            <span className="text-danger">{emailValidationState}</span>
                            <div className="d-flex justify-content-center align-items-center gap-3">
                                <label className="control-label">
                                    Password
                                </label>
                                <div className="visibility-wrapper d-flex position relative justify-content-end align-items-center">
                                    <input type="password" className="form-control ms-1" name="password" ref={inputRef} value={formData.password ? formData.password : ""} onChange={onChange} />
                                    <i type="button" className="fa-solid fa-eye position-absolute me-2" ref={iconRef} onClick={passwordShow}></i>
                                </div>
                            </div>
                            <span className="text-danger">{passwordValidationState}</span>
                            <div className="d-flex justify-content-center gap-4">
                                <Link to="/DispatchSignUp">
                                    <button className="btn btn-primary rounded-3">
                                        SignUp
                                    </button>
                                </Link>
                                <button className="btn btn-secondary rounded-3" disabled={formData.loading}>
                                    {formData.loading ? "Checking Email and Password" : "Login"}
                                </button>
                            </div>
                            {/* <div className="d-flex justify-content-center">
                                <div className="col-lg-4">
                                    <button type="button" className="text-nowrap forgot-link btn btn-primary" onClick={ResetPassword} disabled={forgotCoolDown > 0}>
                                        Forget Password
                                    </button>
                                    <span className="text-nowrap mt-5"> {forgotCoolDown > 0 ? `wait ${forgotCoolDown} seconds` : ""}</span>
                                </div>
                            </div> */}
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default DispatchLogin;