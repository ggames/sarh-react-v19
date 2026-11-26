import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AgentAPI, AgentWithId } from "../../models/agent";
import axiosWithAuth from "../../api/api.axios";
import { useMemo } from "react";
import { Info } from "../../models/info-page";
import { abortArgs } from "@/utils/requestAbort";
import { useAppDispatch } from "@/hooks/store";
import { deleteAgent } from "@/features/agent/agentThunk";

type AgentsResponse = AgentAPI & { totalElements?: number };

export const useAgents = () => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["all-agents"],
    queryFn: async ({ signal }): Promise<AgentsResponse> => {
      const response = await axiosWithAuth.get<AgentsResponse>(
        "/agent/all?page=0&size=1000",
        ...abortArgs(signal)
      );
      return response.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  return {
    agents: data?.content ?? [],
    totalElements: data?.totalElements ?? 0,
    isLoading,
    error,
    refetch,
  };
};

export const useDeleteAgent = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const action = await dispatch(deleteAgent(id));
      if (!deleteAgent.fulfilled.match(action)) throw action.payload ?? new Error("");
      return action.payload;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-agents"] });
    },
  });
};

// Tipamos explícitamente el shape del argumento que react-query pasa al queryFn
type FetchAgentsArg = { pageParam?: number; signal?: AbortSignal };

const fetchAgents = async ({ pageParam = 0, signal }: FetchAgentsArg): Promise<AgentAPI> => {
  const response = await axiosWithAuth.get<AgentAPI>(
    `/agent/all?page=${pageParam}`,
    ...abortArgs(signal)
  );
  return response.data;
};

 type AgentList = { info: Info, results: AgentWithId[]};

// Genéricos: <TQueryFnData, TError, TData, TQueryKey, TPageParam>
export const useAgentInfinite = () => {
   const { data, error, fetchNextPage, status, hasNextPage, isLoading
   }  =useInfiniteQuery({
    queryKey: ["agents"],
    queryFn: fetchAgents,
    initialPageParam: 0,
    getNextPageParam: (lastPage)=> {
   
      const nextPage = lastPage.page.number + 1;
      return nextPage < lastPage.page.totalPages?  nextPage: undefined
    },
  }) 

   const agents = useMemo( () => { 
        const initial: AgentList = {
            info: { size: 0, number: 0, totalElements: 0, totalPages : 0},
            results: [],
        }

        if(!data?.pages) return initial;
    
        return data?.pages.reduce<AgentList> ((acc, page) => {
            acc.results.push(...page.content);
            acc.info = page.page;
            return acc;
        }, initial)  

    }, [data]);

    return { error, fetchNextPage, status, hasNextPage,
          agents, data, isLoading
    }

};
