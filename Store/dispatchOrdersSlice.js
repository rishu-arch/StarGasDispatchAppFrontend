import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
const initialState =
{
    order: [],
    orderByCount: [],
    orderById: [],
    loading: false,
    error: false,
    id: "",
}
export const getOrders = createAsyncThunk("Dispatch/getOrders", async (_, { rejectWithValue }) => {
    const response = await fetch("https://stargasdispatchappbackend.onrender.com/api/orders")
    if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.message);
    }
    const orders = await response.json();
    return orders;
})
export const getOrdersByCount = createAsyncThunk("Dispatch/getOrdersByCount", async ({ pageNum, startIndex, lastIndex }, { rejectWithValue }) => {
    const response = await fetch(`https://stargasdispatchappbackend.onrender.com/api/ordersByCount?pageNum=${pageNum}&startIndex=${startIndex}&lastIndex=${lastIndex}`)
    if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.message);
    }
    const ordersByPageNum = await response.json();
    return ordersByPageNum;
})
export const getOrderById = createAsyncThunk("Dispatch/getOrderById", async (id, { rejectWithValue }) => {
    const response = await fetch(`https://stargasdispatchappbackend.onrender.com/api/orderById?id=${id}`)
    if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.message);
    }
    const orderById = await response.json();
    return orderById;
})
export const changeStatus = createAsyncThunk("Dispatch/changeStatus", async ({status,id,itemIndex}, { rejectWithValue }) => {
    const options = 
    {
        method:"PATCH",
        body:JSON.stringify({status}),
        headers:{
            "Content-Type":"application/json"
        }
    }
    const response = await fetch(`https://stargasdispatchappbackend.onrender.com/api/changeStatus?id=${id}&itemIndex=${itemIndex}`,options)
    if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.message);
    }
    const changedStatus = await response.json();
    return changedStatus;
})
export const getOrdersSlice = createSlice({
    name: "DispatchGetOrders",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(getOrders.pending, (state) => {
            state.loading = false;
            state.error = false;
        })
        builder.addCase(getOrders.fulfilled, (state, action) => {
            state.order = action.payload?.orders ?? [];
            state.loading = false;
            state.error = false;
        })
        builder.addCase(getOrders.rejected, (state) => {
            state.loading = false;
            state.error = true;
        })
        builder.addCase(getOrdersByCount.pending, (state) => {
            state.loading = false;
            state.error = false;
        })
        builder.addCase(getOrdersByCount.fulfilled, (state, action) => {
            state.orderByCount = action.payload?.ordersByCount ?? [];
            state.loading = false;
            state.error = false;
        })
        builder.addCase(getOrdersByCount.rejected, (state) => {
            state.loading = false;
            state.error = true;
        })
        builder.addCase(getOrderById.pending, (state) => {
            state.loading = true;
            state.error = false;
        })
        builder.addCase(getOrderById.fulfilled, (state, action) => {
            state.orderById = action.payload?.orderById ?? [];
            state.phone_number = action.payload?.phone_number ?? "";
            state.loading = false;
            state.error = false;
        })
        builder.addCase(getOrderById.rejected, (state) => {
            state.loading = false;
            state.error = true;
        })
        builder.addCase(changeStatus.pending, (state) => {
            state.loading = true;
            state.error = false;
        })
        builder.addCase(changeStatus.fulfilled, (state,action) => {
            state.message = `User Id ${action.meta.arg.id} updated`
            state.loading = false;
            state.error = false;
        })
        builder.addCase(changeStatus.rejected, (state) => {
            state.loading = false;
            state.error = true;
        })
    }
})
export default getOrdersSlice.reducer;