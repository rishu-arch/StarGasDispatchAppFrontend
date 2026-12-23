import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
const initialState = {
    loading:false,
    error:false,
    email:"",
    password:"",
    id:null
}
export const Login = createAsyncThunk("dispatch/Login",async(formData,{rejectWithValue})=>
{
    try
    {
        const options = 
        {
            method:"POST",
            body:JSON.stringify(formData),
            headers:{
                "Content-Type":"application/json"
            }
        }
        const response = await fetch("https://stargasdispatchappbackend.onrender.com/api/Login",options)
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
const dispatchLoginSlice = createSlice({
    name:"dispatchLogin",
    initialState,
    reducers: {
            resetDispatchFormData: () => (initialState),
            updateDispatchFieldLogin: (state, action) => {
                const { field, value } = action.payload;
                state[field] = value;
            },
            logoutDispatch: () => (initialState),
        },
    extraReducers:(builder) =>
        {
            builder.addCase(Login.pending,(state)=>
            {
                state.loading = false;
                state.error = false;
            })
            builder.addCase(Login.fulfilled,(state,action)=>
            {
                state.id = action.payload?.id ?? 0;
                state.loading = false;
                state.error = false;
            })
            builder.addCase(Login.rejected,(state)=>
            {
                state.loading = false;
                state.error = true;
            })
        }
})
export const {updateDispatchFieldLogin,logoutDispatch} = dispatchLoginSlice.actions;
export default dispatchLoginSlice.reducer;