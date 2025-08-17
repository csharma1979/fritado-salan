import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  isAuthenticated: !!localStorage.getItem('token'),
  //user: null,
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  paymentDetails: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState: initialState,
  reducers: {
    signUpdata: (state, action) => {
      state.isAuthenticated = true
      state.user = action.payload
    },

    loginUser: (state, action) => {
      state.isAuthenticated = true
      state.user = action.payload.user
      state.token = action.payload.token

      const userWithoutPassword = { ...action.payload.data.user }
      delete userWithoutPassword.password

      localStorage.setItem('token', action.payload.data.user.token)
      localStorage.setItem('user', JSON.stringify(userWithoutPassword))
    },

    setPaymentDetails: (state, action) => {
      state.paymentDetails = action.payload
    },

    userToken: (state, action) => {
      state.isAuthenticated = true
      state.token = action.payload
    },
    logoutUser: (state) => {
      state.isAuthenticated = false
      state.user = null
      state.token = null
      state.paymentDetails = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      sessionStorage.removeItem('paymentModalShown')
      localStorage.removeItem('businessName')
      localStorage.removeItem('campaignId')
      localStorage.removeItem('selectedCampaignData')
    },
    //to update the redux state when user update their profile related data
    updateUserProfile: (state, action) => {
      state.user = {
        ...state.user,
        ...action.payload,
      }
      localStorage.setItem('user', JSON.stringify(state.user))
    },
  },
})

export const {
  loginUser,
  userToken,
  logoutUser,
  signUpdata,
  setPaymentDetails,
  updateUserProfile,
} = authSlice.actions

export default authSlice.reducer
