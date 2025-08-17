import React from 'react'
import Breadcrumb from '../../../common/BreadCrumb'
import PageTitle from '../../../common/PageTitle'
import { SiJson } from 'react-icons/si'
import useNodeJsIntegration from '../../ConnectionHooks/WebsiteConnect/useNodeJsIntegration'

const JsonWebhookUrlValidate = () => {
  const{handleButtonClick, loading, webhookStatus, domainData } = useNodeJsIntegration()
  return (
    <div className="container-fluid">
      <div className="inside-page-header ">
        <PageTitle Icon={SiJson} PageTitle="Validate Webhook url" />

        <div className="breadcrumb-margin mt-md-0">
          <Breadcrumb />
        </div>
      </div>
      <div className="container">
        <div className="page-height  p-4">
          <div className="guide-container">
            <h3 className="p-2">Webhook url check</h3>
            <div className=" d-flex flex-row align-items-center justify-content-between  px-2 ">
              <h6>{domainData?.webhookUrl}/api/webhook</h6>{' '}
              <button
                className="btn-db m-0 mb-2"
                disabled={loading}
                onClick={handleButtonClick}
                style={{
                  backgroundColor: webhookStatus === 'active' ? 'green' : '',
                  cursor: loading ? 'not-allowed' : 'pointer',
                }}
              >
                {loading ? (
                  <div class="custom-loader"></div>
                ) : webhookStatus === 'active' ? (
                  'Connected'
                ) : (
                  'Check'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default JsonWebhookUrlValidate
