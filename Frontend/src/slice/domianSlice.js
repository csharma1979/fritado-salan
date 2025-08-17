import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getDomianName } from '../../src/components/services/BusinessDomain/domain'

export const fetchDomainData = createAsyncThunk('domain/fetchDomainData', async (token) => {
  const domain = await getDomianName(token)
  return domain
});

const domainSlice = createSlice({
  name: 'domain',
  initialState: {
    domainData: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDomainData.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDomainData.fulfilled, (state, action) => {
        state.loading = false
        state.domainData = action.payload
      })
      .addCase(fetchDomainData.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
  },
})

export default domainSlice.reducer
