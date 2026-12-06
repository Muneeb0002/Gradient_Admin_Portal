import { useQuery } from "@tanstack/react-query";
import { fetchAdmins,fetchUsers,fetchChatHistory } from "../api/admin.ts";
import type { AdminListResponse,StudentListResponse,ChatListResponse } from "../types/index.ts";



export const useFetchAdminList = () =>{
    return useQuery<AdminListResponse ,Error>({
        queryKey:['admins','list'],
        queryFn:fetchAdmins,
          staleTime: 3 * 60 * 1000       
    })
}

export const useFetchUsersList = () => {
    return useQuery<StudentListResponse,Error>({
        queryKey:['users','list'],
        queryFn:fetchUsers,
        staleTime:3 * 60 * 1000
    })  
}


export const useFetchHistoryList = () => {
    return useQuery<ChatListResponse,Error>({
        queryKey:['history','list'],
        queryFn:fetchChatHistory,
        staleTime:3 * 60 * 1000
    })  
}