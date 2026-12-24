import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { getProfiles } from "../../Store/dispatchProfilesSlice.js";
import { updateDispatchFieldSignUp } from "../../Store/dispatchSignUpSlice.js";
import { addUser } from "../../Store/dispatchSignUpSlice.js";
import { resetDispatchFormData } from "../../Store/dispatchSignUpSlice.js";
import { toast } from "react-toastify";
const DispatchSignUp = () => {
   const [emailValidationState, setEmailValidationState] = useState(null);
   const [passwordValidationState, setPasswordValidationState] = useState(null);
   const [profileValidationState, setProfileValidationState] = useState(null);
   const navigate = useNavigate();
   const inputRef = useRef(null);
   const iconRef = useRef(null);
   const dispatch = useDispatch();
   const formData = useSelector((state) => state.addUser)
   const dispatchProfile = useSelector((state) => state.dispatchProfiles)
   console.log(dispatchProfile)
   const userType = dispatchProfile.profiles.find((x)=>
   (
         x.id === Number(formData.userTypeId)
   ))
   useEffect(() => {
      dispatch(getProfiles())
   }, [])
   const back = () => {
      navigate("/")
   }
   const formCheckValidation = () => {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
      const emailValue = formData.email ? formData.email : ""
      const passwordValue = formData.password ? formData.password : ""
      const profileValue = formData.userTypeId ? formData.userTypeId : ""
      let isValid = true;
      if (profileValue == 0) {
         setProfileValidationState("profile is required")
         isValid = false;
      }
      else {
         setProfileValidationState("")
         isValid = true;
      }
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
         isValid = false;
      }
      else
         {
            setPasswordValidationState("");
         }
      return isValid;
   }
   const onChange = (e) => {
      const { name, value } = e.target;
      dispatch(updateDispatchFieldSignUp({ field: name, value }))
   }
   const handleSubmit = (e) => {
      e.preventDefault();
      if (formData.loading) return
      const isValid = formCheckValidation();
      if (isValid) {
         toast.promise(
            dispatch(addUser(formData))
               .unwrap()
               .then(() => {
                  dispatch(resetDispatchFormData())
                  navigate("/")
               }),
            {
               pending: 'Saving your details...',
               success: `Your Account Has Been Created Your Position is ${userType.user_type}`,
               error: {
                  render({ data }) {
                     return data?.message || 'Failed to save data.';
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
      <div className="signUp">
         <div className="container-fluid">
            <div className="container">
               <div className="d-flex justify-content-center align-items-center vh-100">
                  <div className="shadow-lg p-5 form-bg">
                     <div className="d-flex justify-content-center">
                        <img src="https://starspecialgases.com/wp-content/uploads/2026/09/Star-Gases-Logo.png" className="logo"></img>
                     </div>
                     <form className="d-flex flex-column gap-3 mt-3" onSubmit={handleSubmit} >
                        <div className="d-flex justify-content-center align-items-center gap-5">
                           <label className="control-label">
                              Email
                           </label>
                           <input type="text" className="form-control ms-1" name="email" value={formData.email ? formData.email : ""} onChange={onChange}>
                           </input>
                        </div>
                        <span className="text-danger">{emailValidationState}</span>
                        <div className="d-flex justify-content-center align-items-center gap-3">
                           <label className="control-label">
                              Password
                           </label>
                           <div className="visibility-wrapper d-flex position relative justify-content-end align-items-center">
                              <input type="password" className="form-control ms-2" ref={inputRef} name="password" value={formData.password ? formData.password : ""} onChange={onChange} />
                              <i type="button" className="fa-solid fa-eye position-absolute me-2" ref={iconRef} onClick={passwordShow}></i>
                           </div>
                        </div>
                        <span className="text-danger">{passwordValidationState}</span>
                        <div className="d-flex justify-content-center align-items-center gap-5">
                           <label className="control-label">
                              Profile
                           </label>
                           <select name="userTypeId" className="form-select" onChange={onChange} value={formData.userTypeId || 0}>
                              <option value={0}>Select Profile</option>
                              {dispatchProfile.profiles.map((dispatchProfile, index) => (
                                 <option key={index} value={dispatchProfile.id}>{dispatchProfile.user_type}</option>
                              ))}
                           </select>
                        </div>
                        <span className="text-danger">{profileValidationState}</span>
                     </form>
                     <div className="d-flex justify-content-center mt-5 gap-4">
                        <button className="btn btn-primary rounded-3" onClick={handleSubmit} disabled={formData.loading} >
                           {formData.loading ? "SigningUp..." : "SignUp"}
                        </button>
                        <button className="btn btn-primary" onClick={back}>Back</button>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   )
}
export default DispatchSignUp;