import { lazy } from 'react'

const MarketingCampaign = lazy(
  () => import('./components/views/LeadFlow/Campagins/CampaignSetup/MarketingCampaign'),
)

const ContactsUI = lazy(() => import('./components/views/LeadFlow/ContactLists/ContactsUI'))
const ContactLists = lazy(() => import('./components/views/LeadFlow/ContactLists/ContactLists'))
const UserSearchPrompt = lazy(
  () => import('./components/views/LeadFlow/Campagins/UserSearchPrompt'),
)
const LeadFlow = lazy(() => import('./components/views/LeadFlow/LeadFlow'))
const LeadSettings = lazy(() => import('./components/views/LeadFlow/LeadSettings/LeadSettings'))
const EmailSetup = lazy(() => import('./components/views/API-Channels/Email-Setup/EmailSetup'))
const ConnectImapSmtp = lazy(
  () => import('./components/views/API-Channels/Email-Setup/ConnectImapSmtp'),
)
const Settings = lazy(() => import('./components/views/Settings/Settings'))
const AnalyticsPropertyId = lazy(
  () =>
    import('./components/views/API-Channels/SocialMediaPages/googleAnalytics/AnalyticsPropertyId'),
)
const PaymentHistory = lazy(
  () => import('./components/views/BillingsAndPlans/PaymentHistory/PaymentHistory'),
)
const ConnectAnalytics = lazy(() => import('./components/views/API-Channels/ConnectAnalytics'))
const ProductService = lazy(() => import('./components/views/on-boarding-menu/ProductService'))
const Plans = lazy(() => import('./components/views/BillingsAndPlans/Plans/Plans'))
const BusinessProfiles = lazy(
  () => import('./components/views/on-boarding-menu/BusinessProfile/BusinessProfiles'),
)
const Zapier = lazy(() => import('./components/views/API-Channels/AppBridge/Zapier'))
const ConnectZapier = lazy(() => import('./components/views/API-Channels/AppBridge/ConnectZapier'))
const SocialMediaAutomation = lazy(
  () => import('./components/views/Automation/SocialMediaAutomation'),
)
const HelpCenterMessageModal = lazy(
  () => import('./components/views/HelpCenter/HelpCenterMessageModal'),
)

const BillingAndPlans = lazy(() => import('./components/views/BillingsAndPlans/BillingAndPlans'))
const ConnectOverview = lazy(() => import('./components/views/API-Channels/ConnectOverview'))
const SocialMediaForm = lazy(
  () => import('./components/views/API-Channels/SocialMediaComponents/SocialMediaForm'),
)
const SocialMediaAddApp = lazy(
  () => import('./components/views/API-Channels/SocialMediaComponents/SocialMediaAddApp'),
)
const Facebook = lazy(() => import('./components/views/API-Channels/SocialMediaPages/Fb/Facebook'))
const Linkedin = lazy(
  () => import('./components/views/API-Channels/SocialMediaPages/linkedin/Linkedin'),
)

const Reddit = lazy(() => import('./components/views/API-Channels/SocialMediaPages/Reddit/Reddit'))

const ConnectWebsite = lazy(
  () => import('./components/views/API-Channels/connect-web/ConnectWebsite'),
)

const Dashboard = lazy(() => import('./components/views/dashboard/Dashboard'))
const ConnectSocialMedia = lazy(() => import('./components/views/API-Channels/ConnectSocialMedia'))
const keywords = lazy(() => import('./components/views/on-boarding-menu/Keywords'))
const BillingPlans = lazy(() => import('./components/views/BillingsAndPlans/BillingPlans'))
const OnSiteOverview = lazy(() => import('./components/views/onSite/OnSiteOverview'))
const Profile = lazy(() => import('./components/views/Profile/Profile'))
const PhpIntegration = lazy(
  () => import('./components/views/API-Channels/connect-web/PHP/PhpIntegration'),
)
const NodejsIntegration = lazy(
  () => import('./components/views/API-Channels/connect-web/NodeJs/NodejsIntegration'),
)
const JsonWebhookUrlValidate = lazy(
  () => import('./components/views/API-Channels/connect-web/JsonWebhookUrl/JsonWebhookUrlValidate'),
)
const WordPressIntegration = lazy(
  () => import('./components/views/API-Channels/connect-web/WordPress/WordPressIntegration'),
)
const Contact = lazy(() => import('./components/views/Contact/Contact'))
const EmailAutomation = lazy(() => import('./components/views/Email-automation/EmailAutomation'))

//const BlogSettings = lazy(() => import('./components/views/Settings/BlogSettings'))

const routes = [
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  { path: '/profile', name: 'Profile', element: Profile },

  {
    path: '/connect/connect-social-medias',
    name: 'ConnectSocialMedia',
    element: ConnectSocialMedia,
  },
  {
    path: '/connect/connect-analytics',
    name: 'ConnectAnalytics ',
    element: ConnectAnalytics,
  },

  { path: '/connect-overview', name: 'ConnectOverview', element: ConnectOverview },

  { path: '/social-media-add-app-setting', name: 'SocialMediaAddApp', element: SocialMediaAddApp },
  {
    path: '/connect/connect-social-medias/fb-setting',
    name: 'Facebook',
    element: Facebook,
  },

  {
    path: 'connect/connect-social-medias/linkedin-setting',
    name: 'Linkedin',
    element: Linkedin,
  },

  {
    path: '/connect/connect-social-medias/reddit-setting',
    name: 'Reddit',
    element: Reddit,
  },

  { path: '/social-media-form', name: 'SocialMediaForm', element: SocialMediaForm },
  { path: 'connect', name: 'ConnectWebsite', element: ConnectWebsite },

  // Website integration route
  { path: '/connect/php-integration', name: 'PhpIntegration', element: PhpIntegration },
  { path: '/connect/nodejs-integration', name: 'NodejsIntegration', element: NodejsIntegration },
  {
    path: '/connect/wordpress-integration',
    name: 'WordPressIntegration ',
    element: WordPressIntegration,
  },
  {
    path: '/connect/json-integration',
    name: 'JsonWebhookUrlValidate',
    element: JsonWebhookUrlValidate,
  },

  //******************google analytics -> analytics Info********************* */

  {
    path: '/connect/connect-analytics/connect-google-analytics',
    name: 'AnalyticsPropertyId',
    element: AnalyticsPropertyId,
  },

  // /********************************* Email setup ****************************************** */
  {
    path: '/connect/connect-email',
    name: 'EmailSetup',
    element: EmailSetup,
  },

  {
    path: '/connect/connect-email/connect-imap-smtp',
    name: 'ConnectImapSmtp',
    element: ConnectImapSmtp,
  },

  //Onboarding
  { path: '/business-profile', name: 'BusinessProfiles', element: BusinessProfiles },
  { path: '/business-profile/keywords', name: 'keywords', element: keywords },
  { path: '/business-profile/product-service', name: 'ProductService', element: ProductService },

  { path: '/onsite-code', name: 'OnSiteOverview', element: OnSiteOverview },

  /*****Payment******* */
  { path: '/billing-plan', name: 'BillingPlans', element: BillingPlans },
  { path: '/billing-and-plan', name: 'BillingAndPlans', element: BillingAndPlans },
  { path: '/payment-history', name: 'PaymentHistory', element: PaymentHistory },
  { path: '/select-subscription', name: 'Plans', element: Plans },

  //contact
  { path: '/contact', name: 'Contact', element: Contact },
  { path: '/email-automation', name: 'EmailAutomation', element: EmailAutomation },

  //settings
  { path: '/settings', name: 'Settings', element: Settings },
  { path: '/connect/app-bridge', name: 'ConnectZapier', element: ConnectZapier },
  { path: '/connect/app-bridge/zapier', name: 'Zapier', element: Zapier },

  // social media automation route
  {
    path: '/social-media-automation',
    name: 'SocialMediaAutomation',
    element: SocialMediaAutomation,
  },

  {
    path: '/help-center-modal',
    name: 'HelpCenterMessageModal',
    element: HelpCenterMessageModal,
  },

  // lead
  { path: '/lead-flow', name: 'UserSearchPrompt', element: UserSearchPrompt },
  { path: '/lead-flow/contact-lists', name: 'ContactLists', element: ContactLists },
  { path: '/lead-flow/leads', name: 'LeadFlow', element: LeadFlow },
  { path: '/lead-flow/settings', name: 'LeadSettings', element: LeadSettings },
  { path: '/marketing-campaign', name: 'MarketingCampaign', element: MarketingCampaign },
  { path: '/contact/list/:folderName', name: 'ContactsUI', element: ContactsUI },
]
export default routes
