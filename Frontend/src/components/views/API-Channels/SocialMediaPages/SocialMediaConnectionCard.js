import React from 'react'
import { TbTransfer } from 'react-icons/tb'

const SocialMediaConnectionCard = ({
  logo,
  profilePicture,
  data,
  onPost,
  onDisconnect,
  platform ,
  primaryColor,
  platformIcon: PlatformIcon,
}) => {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center mx-auto h-75 bg-white position-relative"
      style={{ padding: '3.5rem 0' }}
    >
      <div className="d-flex align-items-center justify-content-center">
        <div className="d-flex flex-row gap-3 position-absolute my-3" style={{ top: '20px' }}>
          <div
            className="border rounded d-flex align-items-center justify-content-center bg-white"
            style={{ height: '100px' }}
          >
            <img src={logo} alt="logo" style={{ width: '100px' }} />
          </div>
          <div className="pt-5">
            <TbTransfer color="green" size={34} />
          </div>
          <div
            className="border rounded-circle d-flex align-items-center justify-content-center bg-white"
            style={{ height: '100px' }}
          >
            <img src={profilePicture} alt="profile" style={{ width: '100px' }} />
            <div className="position-absolute" style={{ bottom: '-2px', right: '68px' }}>
            <PlatformIcon size={30} color={primaryColor} />
            </div>
          </div>
        </div>
      </div>
      <div
        className="border rounded-top p-4 mt-4"
        style={{ backgroundColor: `${primaryColor}12`, maxWidth: '370px' }}
      >
        <div style={{ paddingTop: '3.5rem' }}>
          <h6>{platform} Connected Successfully</h6>
          <div className="pt-2">
            <ul>
              {data.map((item) => (
                <div key={item?.id}>
                  <li style={{ listStyleType: 'square' }}>
                    <strong>Account: </strong> {item?.name}
                  </li>
                  <li style={{ listStyleType: 'square' }}>
                    <strong>Profile Id: </strong> {item?.appId}
                  </li>
                </div>
              ))}
              <li style={{ listStyleType: 'square' }}>
                <strong>Status: </strong> Connected and ready to post.
              </li>
              <li style={{ listStyleType: 'square' }}>
                <strong>Next Step: </strong> Auto-publish your content seamlessly to {platform}.
              </li>
            </ul>
          </div>
          <p>
            You can stop this sync with this third party in your {platform} settings. Fritado terms
            apply. Learn more.
          </p>
        </div>
      </div>

      <div className="d-flex flex-column">
        <div className="icon-container">
          <button
            className="btn-db rounded-0 my-0"
            style={{ cursor: 'pointer', width: '370px' }}
            onClick={onPost}
          >
            Test Auto Post
          </button>
          <div className="tooltip my-2">Validate your setup by posting a test update.</div>
        </div>

        <button
          className="btn-db bg-danger rounded-bottom rounded-top-0 my-1"
          onClick={onDisconnect}
          style={{ cursor: 'pointer', width: '370px' }}
        >
          Disconnect Account
        </button>
        <div className="tooltip my-2"> Remove this connection from your {platform} account.</div>
      </div>
    </div>
  )
}

export default SocialMediaConnectionCard
