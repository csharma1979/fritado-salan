import React, { useState } from 'react'
import { FaChevronDown, FaChevronUp, FaCheck } from 'react-icons/fa'
import Breadcrumb from '../../../common/BreadCrumb'
import PageTitle from '../../../common/PageTitle'
import { useNavigate, useLocation } from 'react-router-dom'
import { MdOutlineIntegrationInstructions } from 'react-icons/md'
import { PiCopyThin } from 'react-icons/pi'
import { NextJsguideData } from '../../../data/IntegrationGuide/NextJsGuideData'
import useNodeJsIntegration from '../../ConnectionHooks/WebsiteConnect/useNodeJsIntegration'

const NodejsIntegration = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [openIndex, setOpenIndex] = useState(null)
  const [copiedIndex, setCopiedIndex] = useState(null)
  const { handleButtonClick, errorMessage, loading, webhookStatus, domainData } =
    useNodeJsIntegration(location, navigate)

  const toggleGuide = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)

    setTimeout(() => {
      setCopiedIndex(null)
    }, 5000)
  }

  return (
    <div className="container-fluid">
      <div className="inside-page-header ">
        <PageTitle
          Icon={MdOutlineIntegrationInstructions}
          PageTitle="Next.js Website Integration"
        />

        <div className="breadcrumb-margin mt-md-0">
          <Breadcrumb />
        </div>
      </div>
      <div className="container">
        <div className="page-height p-4">
          <div className="guide-container">
            <h3 className="p-2">Webhook url check</h3>
            <div className=" d-flex flex-row align-items-center justify-content-between  px-2 ">
              <h6>{domainData?.webhookUrl}/api/webhook</h6>{' '}
              <div className="d-flex flex-column ">
                <div className="">
                  <button
                    className=" btn-db m-0 mb-2"
                    disabled={webhookStatus === 'active'}
                    onClick={handleButtonClick}
                    style={{
                      color:webhookStatus === 'active' ? 'white' : '',
                      backgroundColor: webhookStatus === 'active' ? 'green' : '',
                      cursor: loading ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {loading ? (
                      <div className="custom-loader"></div>
                    ) : webhookStatus === 'active' ? (
                      'Connected'
                    ) : (
                      'Check'
                    )}
                  </button>
                </div>
                <div>
                  {webhookStatus === 'inactive' && errorMessage && (
                    <h6 className="text-danger text-center mt-3">{errorMessage}</h6>
                  )}
                </div>
              </div>
            </div>
          </div>
          {NextJsguideData.map((guide, index) => (
            <div key={index} className="guide-container">
              <div
                className="d-flex justify-content-between align-items-center px-2 py-3"
                onClick={() => toggleGuide(index)}
              >
                <h6>{guide.title}</h6>
                <span>{openIndex === index ? <FaChevronUp /> : <FaChevronDown />}</span>
              </div>
              {openIndex === index && (
                <div className="px-2">
                  <p className="">{guide.content}</p>
                  {guide.code && (
                    <div className="d-flex justify-content-between guide-container p-2 bg-white">
                      <pre className="">{guide.code}</pre>

                      {copiedIndex === index ? (
                        <FaCheck className="custom-react-icon" title="Copied!" />
                      ) : (
                        <PiCopyThin
                          className="custom-react-icon"
                          size={18}
                          onClick={() => copyToClipboard(guide.code, index)}
                          title="Copy to clipboard"
                        />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default NodejsIntegration
