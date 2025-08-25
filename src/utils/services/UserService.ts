import { jwtDecode } from "jwt-decode";
import http from "../api/http-common";
import { User } from "../lib/types";
import { AxiosError, AxiosResponse } from "axios";
import { useNavigate } from "react-router-dom";

type AuthResponse = {
    // id: number,
    username: string,
    email: string,
    // firstName: string,
    // lastName: string,
    // gender: string,
    access_token: string,
    refresh_token: string
}

type RefreshAuthResponse = {
    accessToken: string
    refreshToken: string
}

const loginUser = (username: string, password:  string): Promise<AuthResponse> => {
    return http.post<any>(
        '/auth/login', 
        {
            "email": username,
            "password": password,
        }).then(resp => {
            const authResponse: AuthResponse = resp.data;
            console.log(authResponse.access_token)
            setAccessToken(authResponse.access_token);
            setRefreshToken(authResponse.refresh_token);
            return authResponse;
        } )
}

const logoutUser = async () => {
    const tokens = {
        access_token: getAccessToken(),
        refresh_token: getRefreshToken(),
    };

    await http.post('auth/logout', tokens);
    setAccessToken(null);
    setRefreshToken(null)
}


const getUser = async (id: number): Promise<User> => {
    const response: AxiosResponse<User> = await http.get<User>(
        `/auth/${id}`
    )
    return response.data;
}

const getAuthUser = async (): Promise<User> => {
    try{
        const authUser = await http.get<User>(
        '/users/me',)        
        return authUser.data;
    } catch(error: unknown) {
        if(error instanceof AxiosError && error.response?.status === 401){
            throw new Error('Unauthorized');
        }
        throw new Error("Failed to fetch auth user");
    }
}

const getAccessToken = () => {
    return localStorage.getItem('accessToken'); 
};

const getRefreshToken = () => {
    return localStorage.getItem('refreshToken'); 
  };

const setAccessToken = (token: string | null) => {
    localStorage.setItem('accessToken', token ? token : '');
 }

const setRefreshToken = (token: string | null) => {
    localStorage.setItem('refreshToken', token ? token : '');
} 

const checkToken = async (): Promise<void> => {
  try {
    await http.post("/auth/check", {
      accessToken: localStorage.getItem("accessToken"),
    });
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response?.status === 401) {
      await refreshToken();
    }
    throw new Error("Token check failed");
  }
};

const refreshToken = async(): Promise<string> => {
    try {
      const response = await http.post("/tokens/access", {
        accessToken: localStorage.getItem("accessToken"),
        refreshToken: localStorage.getItem("refreshToken"),
      });
      const { accessToken, refreshToken } = response.data;
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("tokenExpiresAt", (Date.now() + 3600 * 1000).toString()); // Предполагаем 1 час
      return accessToken;
    } catch (error: unknown) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("tokenExpiresAt");
      throw new Error("Failed to refresh token");
    }
  }

const isTokenValid = () : boolean => {
    let isValid: boolean = false;
    const accessToken = localStorage.getItem('accessToken')   

    //TODO: решить проблему с возможным отсутствием значения exp
    if(accessToken && jwtDecode(accessToken).exp! >= Date.now() / 1000){
        isValid = true;
    }

    console.log('is token valid: ',isValid)
    return isValid;
}


const UserService = {
    loginUser,
    refreshToken,
    checkToken,
    getUser,
    getAccessToken,
    getAuthUser,
    logoutUser,
    isTokenValid
}

export default UserService;