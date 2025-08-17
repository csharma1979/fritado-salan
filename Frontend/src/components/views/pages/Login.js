import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Form } from 'react-bootstrap'
import AuthFooter from '../../views/common/AuthFooter'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { loginUser, userToken } from '../../../slice/authSlice'
import Logo from '../../../assets/images/logo2.png'
import { AUTH_API_ROUTES } from '../../services/APIURL/Apis'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { GoogleLogin } from '@react-oauth/google'
import { jwtDecode } from 'jwt-decode'
import { fetchLocationData } from '../../utilities/locationUtils' 


const Login = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { email, password } = formData

  const handleOnChange = ({ currentTarget: input }) => {
    setFormData({ ...formData, [input.name]: input.value })
  }

  const handelOnSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const url = `${AUTH_API_ROUTES.LOGIN}`
      const response = await axios.post(url, formData, { withCredentials: true })
      toast.success('Login Successfull')

      const { token, user, redirectTo } = response.data
      localStorage.setItem('token', token)

      dispatch(loginUser(response))

      dispatch(userToken(token))

      window.location.href = redirectTo
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message)
      } else {
        toast.error("We're experiencing some technical difficulties. Please try again later.")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const decoded = jwtDecode(credentialResponse.credential)

      const location = await fetchLocationData()
      // Send user data to backend
      const response = await axios.post(`${AUTH_API_ROUTES.GOOGLE_SIGNUP}`, {
        email: decoded.email,
        firstname: decoded.given_name,
        lastname: decoded.family_name,
        ...location,
       
      })
      console.log(response, 'res google')
      const { token, user, redirectTo } = response.data

      if (!user || !token) {
        throw new Error('Invalid response from server.')
      }
      localStorage.setItem('token', token)

      dispatch(userToken(token))

      dispatch(loginUser(response))
      toast.success('Login successful!')

      window.location.href = redirectTo || '/dashboard'
    } catch (error) {
      console.error('Error saving user:', error)
      toast.error('Google login failed!')
    }
  }

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search)
    const token = queryParams.get('token')

    if (token) {
      localStorage.setItem('token', token)
      dispatch(userToken(token))
      navigate('/business-info', { replace: true })
    }
  }, [navigate, dispatch])

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }
  return (
    <div className="container-fluid">
      <div className="d-flex align-items-center auth px-0 ">
        <div className="row w-100 mx-0 d-flex flex-column mx-auto">
          <div className="col-lg-4 col-md-6 col-sm-8 mx-auto pt-4">
            <div className="auth-form-light rounded text-left py-4 px-4 px-sm-5 mt-5">
              <div className="brand-logo">
                <img src={Logo} alt="logo" className="d-flex mx-auto" />
              </div>
              <h5 className="mb-3">Hello! Lets get started</h5>

              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => console.log('Login Failed')}
                useOneTap
                text="continue_with"
                size="large"
                width="100%"
              />

              <div className="text-center mt-2 d-flex align-items-center">
                <hr className="flex-grow-1 me-2" />
                <span className="text-muted">OR</span>
                <hr className="flex-grow-1 ms-2" />
              </div>

              <Form onSubmit={handelOnSubmit} className="">
                <Form.Group className=" d-flex search-field">
                  <Form.Control
                    required
                    type="email"
                    name="email"
                    id="validationServer01"
                    value={email}
                    placeholder="Email"
                    onChange={handleOnChange}
                    size="lg"
                    className="h-auto my-2"
                  />
                </Form.Group>
                <Form.Group className="d-flex search-field position-relative">
                  <Form.Control
                    required
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={password}
                    placeholder="Password"
                    onChange={handleOnChange}
                    size="lg"
                    className="h-auto"
                  />
                  <span
                    onClick={togglePasswordVisibility}
                    className="position-absolute top-50 end-0 translate-middle-y me-3 cursor-pointer"
                    style={{ cursor: 'pointer' }}
                  >
                    {!showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </Form.Group>
                <button
                  type="submit"
                  disabled={!email || !password}
                  className="mt-3 btn btn-block btn-primary btn-lg font-weight-medium auth-form-btn"
                >
                  {!loading ? 'SIGN IN' : 'PROCESSING...'}
                </button>
                <div className="my-2 d-flex justify-content-between align-items-center">
                  <div className="form-check">
                    <label className="form-check-label text-secondary">
                      <input type="checkbox" className="check-input" />
                      <i className="input-helper pe-1"></i>
                      Remember me
                    </label>
                  </div>
                  <Link to="/forgot-password" className="auth-link text-secondary">
                    Forgot password?
                  </Link>
                </div>

                <div className="text-center  font-weight-light">Don't have an account? </div>
              </Form>
              <div>
                <Link to="/register">
                  <button className="mt-3 btn-without-bg auth-form-btn">Create account</button>
                </Link>
                <p className="text-center mt-2 font-weight-light">
                  <Link to="/register" className="text-color">
                    Need Assistance?
                  </Link>
                </p>
              </div>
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

export default Login
