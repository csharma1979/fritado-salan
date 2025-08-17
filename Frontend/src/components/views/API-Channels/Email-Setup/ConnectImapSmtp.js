import React, { useState } from 'react'
import Breadcrumb from '../../common/BreadCrumb'
import PageTitle from '../../common/PageTitle'
import { TfiEmail } from 'react-icons/tfi'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const ConnectImapSmtp = () => {
  const navigate = useNavigate()
  const [connectionType, setConnectionType] = useState('smtp')
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    imapHost: '',
    imapPort: '',
    smtpHost: '',
    smtpPort: '',
    apiKey: '',
    provider: '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      }

      const body =
        connectionType === 'smtp'
          ? {
              firstName: formData.firstName,
              lastName: formData.lastName,
              email: formData.email,
              password: formData.password,
              imapHost: formData.imapHost,
              imapPort: formData.imapPort,
              smtpHost: formData.smtpHost,
              smtpPort: formData.smtpPort,
              provider: 'SMTP/IMAP',
            }
          : {
              email: formData.email,
              apiKey: formData.apiKey,
              provider: 'brevo',
            }

      const res = await axios.post('https://server.fritado.com/api/smtp/save-smtp-config', body, config)
      navigate('/connect/connect-email')

      setMessage(res.data.message)
    } catch (err) {
      console.log(err, 'error while saving config')
      setError(err.response?.data?.error || 'Something went wrong.')
    }
  }

  return (
    <div className="container-fluid">
      <div className="inside-page-header">
        <PageTitle Icon={TfiEmail} PageTitle="Connect Email Provider" />
        <div className="breadcrumb-margin mt-md-0">
          <Breadcrumb />
        </div>
      </div>

      <div className="container">
        <div className="bg-white page-height p-4">
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}

          {/* Provider Selection Dropdown */}
          <div className="mb-4">
            <label className="form-label">Select Connection Type</label>
            <select
              className="form-control"
              value={connectionType}
              onChange={(e) => setConnectionType(e.target.value)}
            >
              <option value="brevo">Brevo (Sendinblue)</option>
              <option value="smtp">SMTP /IMAP Connection</option>
            </select>
          </div>

          {/* Dynamic Form */}
          <form className="row g-3" onSubmit={handleSubmit}>
            {connectionType === 'smtp' ? (
              <>
                <div className="col-md-6">
                  <input
                    type="text"
                    name="firstName"
                    className="form-control"
                    placeholder="First Name"
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <input
                    type="text"
                    name="lastName"
                    className="form-control"
                    placeholder="Last Name"
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="Email address to connect"
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    placeholder="IMAP Password"
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <input
                    type="text"
                    name="smtpHost"
                    className="form-control"
                    placeholder="SMTP Host"
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <input
                    type="text"
                    name="smtpPort"
                    className="form-control"
                    placeholder="SMTP Port"
                    onChange={handleChange}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="col-12">
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="Email"
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <input
                    type="text"
                    name="apiKey"
                    className="form-control"
                    placeholder="API Key"
                    onChange={handleChange}
                  />
                </div>
              </>
            )}

            <div className="d-flex flex-row  gap-2">
              <button type="submit" className="btn-db ">
                Connect
              </button>
              {/* <button type="submit" className="btn-db ">
                Test connection
              </button> */}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ConnectImapSmtp
