import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginThunk, logoutThunk, registerThunk } from '../store/slices/authSlice';

export default function useAuth() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user, isAuthenticated, loading, error } = useSelector((s) => s.auth);

  const login = async (credentials) => {
    const res = await dispatch(loginThunk(credentials));
    if (loginThunk.fulfilled.match(res)) navigate('/');
    return res;
  };

  const register = async (data) => {
    const res = await dispatch(registerThunk(data));
    if (registerThunk.fulfilled.match(res)) navigate('/login');
    return res;
  };

  const logout = async () => {
    await dispatch(logoutThunk());
    navigate('/login');
  };

  return { user, isAuthenticated, loading, error, login, register, logout };
}
