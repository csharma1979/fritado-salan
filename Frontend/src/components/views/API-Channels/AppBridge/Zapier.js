import React from 'react'
import { SiZapier } from 'react-icons/si'
import NoConnection from '../SocialMediaPages/NoConnection'
import PageTitle from '../../common/PageTitle'
import Breadcrumb from '../../common/BreadCrumb'

const Zapier = () => {
  return (
    <div className="container-fluid">
      <div className="inside-page-header ">
        <PageTitle Icon={SiZapier} PageTitle="Zapier app setting" />

        <div className="breadcrumb-margin mt-md-0">
          <Breadcrumb />
        </div>
      </div>

      <NoConnection
        heading={'No Zapier Account Connected'}
        desc1={" It seems you haven't connected a Zapier account yet."}
        desc2={
          'To get started, please connect your Zapier account to enable seamless content posting.'
        }
        linkUrl={'zapier connection url'}
      />
    </div>
  )
}

export default Zapier
