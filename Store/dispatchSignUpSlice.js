import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
const initialState = {
    email: "",
    password: "",
    userTypeId: 0,
    loading: false,
    error: false
}
export const addUser = createAsyncThunk("dispatch/addUser", async (formData, { rejectWithValue }) => {
    const options = {
        method: "POST",
        body: JSON.stringify(formData),
        headers: {
            "Content-type": "application/json"
        }
    }
    try {
        const response = await fetch("https://stargasdispatchappbackend.onrender.com/api/SignUp", options)
        if (!response.ok) {
            const errorData = await response.json();
            return rejectWithValue(errorData.message)
        }
        const data = await response.json();
        return data;
    } catch (error) {
        return rejectWithValue(error.message)
    }
})
const addUserSlice = createSlice({
    name: "addUser",
    initialState,
    reducers: {
        resetDispatchFormData: () => (initialState),
        updateDispatchFieldSignUp: (state, action) => {
            const { field, value } = action.payload;
            state[field] = value;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(addUser.pending, (state) => {
            state.loading = true,
                state.error = false
        })
        builder.addCase(addUser.fulfilled, () => (initialState))
        builder.addCase(addUser.rejected, (state) => {
            state.loading = false,
                state.error = true
        })
    }
})
export const { updateDispatchFieldSignUp, resetDispatchFormData } = addUserSlice.actions;
export default addUserSlice.reducer