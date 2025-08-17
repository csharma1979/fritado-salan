import React, { useState, useEffect } from 'react'
import AuthFooter from '../common/AuthFooter'
import { useNavigate, useParams, Link, useLocation } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { useDispatch } from 'react-redux'
import Logo from '../../../assets/images/logo2.png'
import { AUTH_API_ROUTES } from '../../services/APIURL/Apis'
import { FaEye, FaEyeSlash } from 'react-icons/fa'

const NewPassword = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { token } = useParams()
  const [formData, setFormData] = useState({
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const { password } = formData
  const [isTyping, setIsTyping] = useState(false)
  const [criteriaMet, setCriteriaMet] = useState({
    minLength: false,
    hasUppercase: false,
    hasLowercase: false,
    hasNumber: false,
    hasSpecialChar: false,
  })
  // Check password criteria
  const checkPasswordCriteria = (password) => {
    return {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecialChar: /[!@#$%^&*()_+{}[\]:;<>,.?/~\\-]/.test(password),
    }
  }
  useEffect(() => {
    if (isTyping) {
      const updatedCriteria = checkPasswordCriteria(password)
      setCriteriaMet(updatedCriteria)
    }
  }, [password, isTyping])

  const handleOnChange = ({ currentTarget: input }) => {
    //  console.log('input typing value', input.value)
    setFormData({ ...formData, [input.name]: input.value })
    setIsTyping(true)
  }

  const handlePasswordReset = async (e) => {
    e.preventDefault()
    // Check if password meets criteria
    const passwordCriteriaMet = Object.values(criteriaMet).every((criterion) => criterion)
    if (!passwordCriteriaMet) {
      toast.error('Please ensure the password meets the criteria.')
      return
    }

    try {
      let url = `${AUTH_API_ROUTES.NEW_PASSWORD}`
      console.log('resetpassowrd url ', url)
      const res = await axios.post(url, {
        password,
        token,
      })
      console.log('resdata', res)
      toast.success('Password Reset Successfull')
      navigate('/login')
    } catch (error) {
      if (error.response && error.response.status === 403) {
        toast.error('Token expired. Please generate a new link.')
      } else {
        toast.error('Error resetting password')
      }
      console.error(error)
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }
  // Determines if the validation box should be shown (only when typing and criteria are not fully met)
  const shouldShowValidationBox =
    isTyping && Object.values(criteriaMet).some((criterion) => !criterion)

  return (
    <div className="container-fluid">
      <div className="d-flex align-items-center auth px-0">
        <div className="row w-100 mx-0 d-flex flex-column mx-auto">
          <div className="col-lg-4 col-md-6 col-sm-8  mx-auto pt-4">
            <div className="auth-form-light text-left py-4 px-4 px-sm-5 mt-5">
              <div className="brand-logo">
                <img src={Logo} alt="logo" className="d-flex mx-auto" />
              </div>
              <h5>Enter your new password</h5>
              <h6 className="fw-normal">Ensure it's strong and secure</h6>
              <form className="pt-2">
                <div className="form-group">
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={password}
                    placeholder="Password"
                    className="form-control form-control-lg"
                    onChange={handleOnChange}
                  />
                  <span
                    onClick={togglePasswordVisibility}
                    className="position-absolute top-50 end-0 translate-middle-y me-3 cursor-pointer"
                  >
                    {!showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>

                  {shouldShowValidationBox && (
                    <div className="password-tooltip">
                      <p>Your password must have:</p>
                      <ul className="text-danger password-list">
                        <li style={{ color: criteriaMet.minLength ? 'green' : 'red' }}>
                          More than 8 characters
                        </li>
                        <li style={{ color: criteriaMet.hasUppercase ? 'green' : 'red' }}>
                          Uppercase characters (A-Z)
                        </li>
                        <li style={{ color: criteriaMet.hasLowercase ? 'green' : 'red' }}>
                          Lowercase characters (a-z)
                        </li>
                        <li style={{ color: criteriaMet.hasNumber ? 'green' : 'red' }}>
                          Numbers (0-9)
                        </li>
                        <li style={{ color: criteriaMet.hasSpecialChar ? 'green' : 'red' }}>
                          Special characters (~*!@$#%_+.?:,{})
                        </li>
                      </ul>
                    </div>
                  )}
                </div>

                <button
                  onClick={handlePasswordReset}
                  className="mt-3 btn btn-block btn-primary btn-lg font-weight-medium auth-form-btn"
                >
                  RESET PASSWORD
                </button>
                <div className="text-center mt-4 font-weight-light">
                  <Link to="/signup" className="text-color">
                    Need Assistance?
                  </Link>
                </div>
              </form>
            </div>
          </div>
          <div className="col-12  d-flex mx-auto">
            <div className="mt-5 custom-margin">
              <h6 className="my-2 fw-bolder">Authorized Users Only</h6>
              <p className="text-justify">
                Welcome to Fritado AI’s secure platform, designed exclusively for authorized users.
                By accessing this system, you consent to monitoring and acknowledge our commitment
                to safeguarding data and preventing unauthorized activity. Continued use indicates
                your agreement with our Privacy Policy and Terms of Service. If you do not agree,
                please exit now.
              </p>
            </div>
          </div>
          <AuthFooter />
        </div>
      </div>
    </div>
  )
}

export default NewPassword
