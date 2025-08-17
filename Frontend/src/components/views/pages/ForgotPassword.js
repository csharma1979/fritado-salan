import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthFooter from '../common/AuthFooter'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { useDispatch } from 'react-redux'
// import { setToken } from '../../../slice/tokenSlice'
import Logo from '../../../assets/images/logo2.png'
import { AUTH_API_ROUTES } from '../../services/APIURL/Apis'

const ForgotPassword = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const dispatch = useDispatch()

  const handelOnSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = `${AUTH_API_ROUTES.FORGOT_PASSWORD}`
      const res = await axios.post(url, { email })
      // console.log(res)
      //dispatch(setToken(res.data.data.token));
      setEmailSent(true)
      toast.success('Email sent  Successfull')
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message)
      } else {
        toast.error("We're experiencing some technical difficulties. Please try again later.")
      }
      //console.log(error)
    }
  }
  return (
    <div className="container-fluid">
      <div className="d-flex align-items-center auth px-0">
        <div className="row w-100 mx-0 d-flex flex-column mx-auto">
          <div className="col-lg-4 col-md-6 col-sm-8  mx-auto pt-4">
            <div className="auth-form-light text-left py-4 px-4 px-sm-5 mt-5">
              <div className="brand-logo">
                <img src={Logo} alt="logo" className="d-flex mx-auto" />
              </div>
              <h5>{!emailSent ? 'Forgot your password?' : 'Check your inbox'}</h5>
              <h6 className="fw-normal">
                {!emailSent
                  ? 'Reset it easily to regain access.'
                  : `We have sent the reset password email to ${email}`}
              </h6>
              <form onSubmit={handelOnSubmit} className="pt-2">
                {!emailSent && (
                  <div className="form-group">
                    <input
                      required
                      type="email"
                      name="email"
                      value={email}
                      placeholder="Enter Email address"
                      className="form-control form-control-lg"
                      id="exampleInputPassword1"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!email}
                  className="mt-3 btn btn-block btn-primary btn-lg font-weight-medium auth-form-btn"
                >
                  {!emailSent ? 'RESET PASSWORD' : 'Resend Email'}
                </button>
                <div className="text-center mt-4 font-weight-light">
                  <Link to="/login" className="text-color">
                  Need Assistance?
                  </Link>
                </div>
              </form>
            </div>
          </div>
          <div className="col-12  d-flex mx-auto">
            <div className="mt-5 custom-margin">
              <h6 className="my-2 fw-bolder">Authorized Users Only</h6>
              <p className=" text-justify">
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

export default ForgotPassword
