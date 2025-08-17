import React, { useEffect, useState } from 'react'
import { FaLinkedin } from 'react-icons/fa6'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { TbTransfer } from 'react-icons/tb'
import Breadcrumb from '../../../common/BreadCrumb'
import axios from 'axios'
import logo from '../../../../../assets/images/logo2.png'
import { toast } from 'react-hot-toast'
import PageTitle from '../../../common/PageTitle'
import NoConnection from '../NoConnection'
import useLinkedinConnect from '../../ConnectionHooks/LinkedinHook/useLinkedinConnect'
import SocialMediaConnectionCard from '../SocialMediaConnectionCard'

const Linkedin = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const {
    dataForPage,
    profilePicture,
    loading,
    fetchLinkedInUserData,
    handleDeleteLinkedInData,
    handlePostToLinkedIn,
  } = useLinkedinConnect(searchParams)

  const getLinkedInAuthURL = () => {
    const linkedinAuthURL = 'https://www.linkedin.com/oauth/v2/authorization'

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: process.env.LINKEDIN_CLIENT_ID,
      redirect_uri: 'https://platform.fritado.com/connect/connect-social-medias/linkedin-setting',
      scope: 'r_liteprofile w_member_social',
      state: 'eGCaVwPTGDfgoqkfLtBCe54q',
    })

    return `${linkedinAuthURL}?${params.toString()}`
  }

  useEffect(() => {
    const code = searchParams.get('code')
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
    const fetchAccessToken = async () => {
      try {
        const response = await axios.post(
          `https://server.fritado.com/api/get-access-token`,
          {
            code,
          },
          config,
        )

        toast.success('LinkedIn account connected successfully!')
        await fetchLinkedInUserData()
        navigate('/connect/connect-social-medias/linkedin-setting')
      } catch (error) {
        toast.error('An error occurred while connecting the LinkedIn account.')
        console.error('Error:', error.response ? error.response.data : error.message)
      }
    }

    if (code) {
      fetchAccessToken()
    }
  }, [searchParams])

  const linkedinAuthURL = getLinkedInAuthURL()

  return (
    <div className="container-fluid">
      <div className="inside-page-header ">
        <PageTitle Icon={FaLinkedin} PageTitle="Linkedin app setting" />

        <div className="breadcrumb-margin mt-md-0">
          <Breadcrumb />
        </div>
      </div>

      {/* card  */}
      {dataForPage.length ? (
        <div
          className=" d-flex flex-column align-items-center justify-content-center mx-auto h-75 bg-white  position-relative "
          style={{ padding: '3.5rem 0' }}
        >
          <div className="d-flex align-items-center justify-content-center">
            <div className="d-flex flex-row gap-3 position-absolute my-3" style={{ top: '20px' }}>
              <div
                className="border rounded d-flex align-items-center justify-content-center bg-white"
                style={{ height: '100px' }}
              >
                <img src={logo} alt="logo" className="" style={{ width: '100px' }} />
              </div>
              <div className="pt-5">
                <TbTransfer color="green" size={34} />
              </div>
              <div
                className="border rounded-circle d-flex align-items-center justify-content-center bg-white"
                style={{ height: '100px' }}
              >
                <img src={profilePicture} alt="profile" className="" style={{ width: '100px' }} />
                <div className="position-absolute" style={{ bottom: '-2px', right: '68px' }}>
                  {' '}
                  <FaLinkedin size={30} color="#0077B5" />{' '}
                </div>
              </div>
            </div>
          </div>
          <div
            className="border rounded-top  p-4 mt-4"
            style={{ backgroundColor: '#004a6512', maxWidth: '370px' }}
          >
            <div className="" style={{ paddingTop: '3.5rem ' }}>
              <h6>LinkedIn Connected Successfully</h6>
              <div className="pt-2">
                <ul>
                  {dataForPage.map((user) => (
                    <div>
                      <li key={user.id} style={{ listStyleType: 'square' }}>
                        <strong>Account: </strong> {user.name}
                      </li>
                      <li style={{ listStyleType: 'square' }}>
                        <strong>Profile Id: </strong> {user.appId}
                      </li>
                    </div>
                  ))}

                  <li style={{ listStyleType: 'square' }}>
                    <strong>Status: </strong> Connected and ready to post.
                  </li>
                  <li style={{ listStyleType: 'square' }}>
                    <strong>Next Step: </strong> Auto-publish your content seamlessly to LinkedIn.
                  </li>
                </ul>
              </div>
              <p>
                You can stop this sync with this third party in your LinkedIn settings. Fritado
                terms apply. Learn more.
              </p>
            </div>
          </div>

          <div className="d-flex flex-column">
            <div className="icon-container">
              <button
                className="btn-db rounded-0 my-0"
                style={{ cursor: 'pointer', width: '370px' }}
                onClick={handlePostToLinkedIn}
              >
                Test Auto Post
              </button>

              <div className="tooltip my-2">Validate your setup by posting a test update.</div>
            </div>

            <button
              className="btn-db bg-danger rounded-bottom rounded-top-0 my-1"
              onClick={handleDeleteLinkedInData}
              style={{ cursor: 'pointer', width: '370px' }}
            >
              Disconnect Account
            </button>
            <div className="tooltip my-2"> Remove this connection from your LinkedIn account.</div>
          </div>
        </div>
        // <SocialMediaConnectionCard
        //   logo={logo}
        //   profilePicture={profilePicture}
        //   data={dataForPage}
        //   onPost={handlePostToLinkedIn}
        //   onDisconnect={handleDeleteLinkedInData}
        //   platform="LinkedIn"
        //   primaryColor="#0077B5"
        //   platformIcon={FaLinkedin}
        // />
      ) : (
        <NoConnection
          heading={'No LinkedIn Account Connected'}
          desc1={" It seems you haven't connected a LinkedIn account yet."}
          desc2={
            'To get started, please connect your LinkedIn account to enable seamless content posting.'
          }
          linkUrl={linkedinAuthURL}
        />
      )}
    </div>
  )
}

export default Linkedin
