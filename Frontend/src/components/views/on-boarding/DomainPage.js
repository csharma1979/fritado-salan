import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../../../assets/images/logo2.png'
import { useDispatch } from 'react-redux'
import { userToken } from '../../../slice/authSlice'
import { checkIfProjectUrlExists, savingDomainUrl } from '../../services/BusinessDomain/domain'
import { toast } from 'react-hot-toast'
import { updateProgress } from '../../services/Auth/AuthApi'

const DomainPage = () => {
  const [urlInput, setUrlInput] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search)
    const token = queryParams.get('token')

    if (token) {
      // console.log('Token found in URL:', token)
      localStorage.setItem('token', token)
      dispatch(userToken(token))
      navigate('/business-domain', { replace: true })
    } else {
      const storedToken = localStorage.getItem('token')
      if (!storedToken) {
        // console.log('No token found. Redirecting to login.')
        navigate('/login')
      }
    }
  }, [navigate, dispatch])

  const handleOnChange = (e) => {
    const inputPrefix = e.target.value.trim() //seo.com
    setUrlInput(inputPrefix.startsWith('https://') ? inputPrefix.slice(8) : inputPrefix)
  }

  useEffect(() => {
    ;(async () => {
      try {
        await updateProgress('/business-domain', false)
      } catch (error) {
        console.error('Failed to update progress on domain page load:', error)
      }
    })()
  }, [])

  const fetchData = async (e) => {
    e.preventDefault()

    if (!urlInput.trim()) {
      toast.error('Please enter a valid domain URL.')
      return
    }
    setLoading(true)
    const modifiedUrlInput = `https://${urlInput}`

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('Token not found')
      }

      const exists = await checkIfProjectUrlExists(modifiedUrlInput, token)
      if (exists) {
        toast.error(
          'Domain is already associated with a different account. Please reach out to support for further assistance.',
        )
        setLoading(false)
      } else {
        await savingDomainUrl(modifiedUrlInput, token)
        navigate('/portal-walk-through')
        localStorage.setItem('modifiedUrlInput', modifiedUrlInput)
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error("We're experiencing some technical difficulties. Please try again later.")
      setLoading(false)
    }
  }

  return (
    <div>
      <div className=" container-fluid mt-2 d-flex align-items-center mx-auto auth px-0">
        <div className="row w-100 d-flex flex-column mx-auto mx-0">
          <div className="col-lg-4 col-md-6 col-sm-8 mx-auto pt-5">
            <div className="auth-form-light text-left py-5 px-4 px-sm-5 my-4">
              <div className="brand-logo">
                <img src={Logo} alt="logo" className="d-flex mx-auto" />
              </div>
              <h5>New here?</h5>
              <h6 style={{ textAlign: 'justify' }} className="fw-normal">
                Hello! I'm Fritado AI, your dedicated assistant designed to enhance your business's
                SEO. Just share your URL, and I'll handle automatic weekly SEO optimization. Ready
                to expand your customer reach? Let's begin!
              </h6>
              <form className="pt-3" onSubmit={fetchData}>
                <div className="form-group d-flex flex-row">
                  <div className="d-flex align-items-center px-2 text-center">
                    <span className="fs-5">https://</span>
                  </div>
                  <input
                    required
                    type="text"
                    name="urlInput"
                    value={urlInput}
                    onChange={handleOnChange}
                    placeholder="example.com"
                    className="form-control form-control-lg"
                  />
                </div>
                <button
                  //onClick={fetchData}
                  type="submit"
                  className="mt-3 btn btn-block btn-primary btn-lg font-weight-medium auth-form-btn"
                >
                  SUBMIT
                </button>

                <div className="text-center mt-4 font-weight-light">
                  <Link to="/help-center-page" target="_blank" className="text-color">
                    Need help ?
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DomainPage
