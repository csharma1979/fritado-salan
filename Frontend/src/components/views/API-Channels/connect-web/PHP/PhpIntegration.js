import React from 'react'
import { PiPlugsConnectedDuotone } from 'react-icons/pi'
import { BsFileEarmarkCodeFill } from 'react-icons/bs'
import { useNavigate, useLocation } from 'react-router-dom'
import { TbFileTypePhp } from 'react-icons/tb'
import Breadcrumb from '../../../common/BreadCrumb'
import PageTitle from '../../../common/PageTitle'
import usePhpIntegration from '../../ConnectionHooks/WebsiteConnect/usePhpIntegration'

const PhpIntegration = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { webhookStatus, loading, errorMessage, domainData, handleButtonClick } = usePhpIntegration(
    location,
    navigate,
  )

  const instructions = [
    { label: 'Create a folder named "fritado" in the root directory.' },
    { label: 'Upload the downloaded file into the "fritado" directory.' },
    { label: 'Do not modify the "webhook.php" file. ' },
    { label: `Access the sample URL at ${domainData?.webhookUrl}. ` },
    {
      label:
        'After creating the folder and uploading the downloaded "webhook.php" file, click the verify button to integrate your website with Fritado AI.',
    },
  ]
  return (
    <div className="container-fluid">
      <div className="inside-page-header ">
        <PageTitle Icon={TbFileTypePhp} PageTitle="PHP Integration" />

        <div className="breadcrumb-margin mt-md-0">
          <Breadcrumb />
        </div>
      </div>

      <div className="container">
        <div className="page-height  bg-white p-4">
          <div className="d-flex flex-column">
            <div className="d-flex flex-column flex-md-row gap-2">
              {/* App details */}

              <div className="m-3 flex-grow-1 border rounded inside-page-bg">
                <div className="p-4">
                  <h3>Instructions</h3>
                  <ul>
                    {instructions.map((rule, index) => (
                      <li key={index} style={{ listStyle: 'square' }}>
                        {rule.label}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Valid oauth redirect uri */}
              <div className="m-3 flex-grow-1 border rounded inside-page-bg">
                <div className="p-4">
                  <p className="fs-6 text-center">
                    <strong>Download webhook file and upload in your main folder</strong>
                  </p>
                  <div className="d-flex flex-column mx-auto justify-content-center align-items-center mt-4">
                    <span className="">
                      <a href="/Fritado-PHP-Integration-Kit.zip" download>
                        <BsFileEarmarkCodeFill size={90} color="#f48122" />
                      </a>
                    </span>
                    <p className="mt-2 fs-6">Webhook.php</p>
                  </div>

                  <div className="d-flex mx-auto justify-content-center">
                    <button
                      className=" btn-db m-0 mb-2"
                      disabled={webhookStatus === 'active'}
                      style={{
                        color: webhookStatus === 'active' ? 'white' : '',
                        backgroundColor: webhookStatus === 'active' ? 'green' : '',
                        cursor: loading ? 'not-allowed' : 'pointer',
                      }}
                      onClick={handleButtonClick}
                    >
                      <span className="pe-2">
                        <PiPlugsConnectedDuotone size={20} />
                      </span>

                      {loading ? (
                        <div className="custom-loader"></div>
                      ) : webhookStatus === 'active' ? (
                        'Connected'
                      ) : (
                        'Connect'
                      )}
                    </button>
                  </div>

                  {webhookStatus === 'inactive' && errorMessage && (
                    <h6 className="text-danger text-center mt-3">{errorMessage}</h6>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PhpIntegration
