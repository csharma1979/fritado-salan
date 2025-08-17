import { FaFacebook, FaLinkedin } from 'react-icons/fa'
import { FaReddit, FaMedium, FaPlug } from 'react-icons/fa6'
import { MdCloudDownload } from 'react-icons/md'
import { Link } from 'react-router-dom'


export const SocialMediaIconArray = [
  // {
  //   id: 1,
  //   icon: <FaFacebook size={95} color="rgb(97 116 221)" />,
  //   elem1: (
  //     <Link to="/connect/connect-social-medias/fb-setting" aria-label="Connect Facebook">
  //       {' '}
  //       <FaPlug size={18} color="#0D8BF1" />{' '}
  //     </Link>
  //   ),
  //   elem2: (
  //     <Link to="" aria-label="Download Facebook Data">
  //       <MdCloudDownload size={20} color="ffc107" />
  //     </Link>
  //   ),
  //   title: 'Facebook',
  // },
  {
    id: 2,
    icon: <FaLinkedin size={95} color="rgb(44 122 185)" />,
    elem1: (
      <Link to="/connect/connect-social-medias/linkedin-setting" aria-label="Connect LinkedIn">
        {' '}
        <FaPlug size={18} color="#0D8BF1" />{' '}
      </Link>
    ),
    elem2: (
      <Link to="" aria-label="Download LinkedIn Data">
        <MdCloudDownload size={20} color="ffc107" />
      </Link>
    ),
    title: 'Linkedin',
  },
  {
    id: 3,
    icon: <FaReddit size={95} color="red" />,
    elem1: (
      <Link to="/connect/connect-social-medias/reddit-setting" aria-label="Connect Reddit">
        {' '}
        <FaPlug size={18} color="#0D8BF1" />{' '}
      </Link>
    ),
    elem2: (
      <Link to="" aria-label="Download Reddit Data">
        <MdCloudDownload size={20} color="ffc107" />
      </Link>
    ),
    title: 'Reddit',
  },
  
]