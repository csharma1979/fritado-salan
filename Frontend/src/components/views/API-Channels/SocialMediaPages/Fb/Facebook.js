import React,{useState , useEffect} from 'react'
import { FaFacebookSquare } from 'react-icons/fa'
import NoConnection from '../NoConnection'
import PageTitle from '../../../common/PageTitle'
import Breadcrumb from '../../../common/BreadCrumb'
import axios from 'axios'
const Facebook = () => {
  const FB_APP_ID = '369928770669585'

  const [connected, setConnected] = useState(false)

  useEffect(() => {
    checkConnectionStatus()
  }, [])

  // Check if Facebook is already connected
  const checkConnectionStatus = async () => {
    try {
      const response = await axios.get('https://server.fritado.com/api/facebook/status')
      if (response.data.connected) {
        setConnected(true)
      }
    } catch (error) {
      console.error('Error checking Facebook connection:', error)
    }
  }

  const handleFacebookLogin = () => {
    window.FB.login(
      (response) => {  // Remove 'async' here
        if (response.status === 'connected') {
          const { accessToken, userID } = response.authResponse;
  
          // Use async/await inside the callback function
          (async () => {
            try {
              // Fetch user details from Facebook
              const userInfo = await new Promise((resolve, reject) => {
                window.FB.api('/me', { fields: 'id,first_name,last_name,email,picture' }, (userInfo) => {
                  if (userInfo.error) {
                    reject(userInfo.error);
                  } else {
                    resolve(userInfo);
                  }
                });
              });
  
              const {
                id: facebookId,
                first_name: firstName,
                last_name: lastName,
                email,
                picture,
              } = userInfo;
  
              // Send the access token and user details to the backend to save in the database
              const backendResponse = await axios.post(
                'https://server.fritado.com/api/facebook/connect',
                {
                  userId: userID, // Use the correct user ID
                  shortLivedToken: accessToken,
                },
              );
  
              alert('Facebook account connected successfully!');
              setConnected(true); // Update state after successful connection
            } catch (error) {
              console.error('Error connecting Facebook account:', error);
              alert('Failed to connect Facebook account.');
            }
          })();
        } else {
          alert('Facebook login failed or was canceled.');
        }
      },
      { scope: 'public_profile,email,pages_manage_posts,pages_read_engagement' },
    );
  };
  

  useEffect(() => {
    window.fbAsyncInit = function () {
      window.FB.init({
        appId: FB_APP_ID,
        cookie: true,
        xfbml: true,
        version: 'v12.0',
      })
      window.FB.AppEvents.logPageView()
    }

    // Load the Facebook SDK
    ;(function (d, s, id) {
      var js,
        fjs = d.getElementsByTagName(s)[0]
      if (d.getElementById(id)) {
        return
      }
      js = d.createElement(s)
      js.id = id
      js.src = 'https://connect.facebook.net/en_US/sdk.js'
      fjs.parentNode.insertBefore(js, fjs)
    })(document, 'script', 'facebook-jssdk')
  }, [])
  return (
    <div className="container-fluid">
      <div className="inside-page-header ">
        <PageTitle Icon={FaFacebookSquare} PageTitle="Facebook app setting" />

        <div className="breadcrumb-margin mt-md-0">
          <Breadcrumb />
        </div>
      </div>

      <NoConnection
        heading={'No Facebook Account Connected'}
        desc1={" It seems you haven't connected a Facebook account yet."}
        desc2={
          'To get started, please connect your Facebook account to enable seamless content posting.'
        }
        linkUrl={'fb connection url'}
      />
      <button onClick={handleFacebookLogin}>connect</button>
    </div>
  )
}

export default Facebook
