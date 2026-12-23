import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
const initialState = {
    loading:false,
    error:false,
    profiles:[]
}
export const getProfiles = createAsyncThunk("dispatch/getProfiles",async(_,{rejectWithValue}) =>
{
    try
    {
        const response = await fetch("https://stargasdispatchappbackend.onrender.com/api/getProfiles")
        if(!response.ok)
        {
            const errorData = await response.json();
           return rejectWithValue(errorData.message) 
        }
        const data = await response.json();
        return data;
    }catch(error)
    {
        return rejectWithValue(error.message)
    }
})
const getProfilesSlice = createSlice({
    name:"dispatchProfiles",
    initialState,
    extraReducers:(builder)=>
    {
        builder.addCase(getProfiles.pending,(state)=>
        {
           state.loading = true;
           state.error = false ;
        })
        builder.addCase(getProfiles.fulfilled,(state,action)=>
        {
            state.loading = false;
            state.error = false;
            state.profiles = action.payload?.profiles ?? [];            
        })
        builder.addCase(getProfiles.rejected,(state)=>
        {
            state.loading = false;
            state.error = true;
        })
    }
})
export default getProfilesSlice.reducer
