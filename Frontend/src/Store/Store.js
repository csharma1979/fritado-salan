// import { configureStore } from '@reduxjs/toolkit'
// //import sidebarReducer from '../slice/sidebarSlice';
// import authReducer from '../slice/authSlice'
// //import tokenReducer from '../slice/tokenSlice';
// //import profileReducer from '../slice/ProfileSlice';
// import themeReducer from '../slice/themeSlice'
// import domainReducer from '../slice/domianSlice'

// export const store = configureStore({
//   reducer: {
//     auth: authReducer,
//     //token: tokenReducer,
//     // profile:profileReducer,
//     // sidebar: sidebarReducer,
//     theme: themeReducer,
//     domain: domainReducer,
//   },
// })


import { configureStore, combineReducers } from '@reduxjs/toolkit'
import { persistStore, persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage'
import {thunk }from 'redux-thunk'

// Reducers
import authReducer from '../slice/authSlice'
import themeReducer from '../slice/themeSlice'
import domainReducer from '../slice/domianSlice'

// Persist config for auth only
const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['user', 'token', 'paymentDetails', 'isAuthenticated'], // what to persist
}

const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  theme: themeReducer,
  domain: domainReducer,
})

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // required for redux-persist
    }).concat(thunk),
})

export const persistor = persistStore(store)
