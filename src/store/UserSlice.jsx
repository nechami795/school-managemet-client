import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const initialValue = {
    user: null,
}

// Thunk for creating a user
export const createUser = createAsyncThunk(
    'user/createUser',
    async (userData, { rejectWithValue }) => {
        try {
            console.log('Sending login request:', userData);
            const response = await axios.post('http://localhost:8080/login/', {
                email: userData.email,
                password: userData.password
            });
            const { token, ...newData } = response.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(newData.user));
            return newData;
        } catch (error) {
            console.error('Login error:', error.response?.data || 'Unknown error'); // לוג לשגיאה
            return rejectWithValue(error.response?.data || 'error');
        }
    }
);

const userSlice = createSlice({
    name: "user",
    initialState: initialValue,
    reducers: {
        logoutUser: (state) => {
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            state.user = null;
        },
        setUser: (state, action) => {
            state.user = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(createUser.fulfilled, (state, action) => {
            state.user = action.payload.user;
        })
    }
});

export const { logoutUser, setUser } = userSlice.actions;
export default userSlice.reducer;