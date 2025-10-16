import {
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from 'wagmi';
import { GREETER_CONTRACT_ABI, GREETER_CONTRACT_ADDRESS } from '../Greeter';
import { baseSepolia } from 'viem/chains';
import type { Hash } from 'viem';

export function useGreeter() {
  // READ: greet()
  const {
    data,
    error: readError,
    refetch: refetchGreeting,
    isLoading: isReading,
  } = useReadContract({
    address: GREETER_CONTRACT_ADDRESS,
    abi: GREETER_CONTRACT_ABI,
    functionName: 'greet',
    chainId: baseSepolia.id,
  });

  // WRITE: setGreeting(...)
  const {
    writeContract,
    data: hash, // transaction hash from write
    isPending: isWritePending,
    error: writeError,
  } = useWriteContract();

  // CONFIRMATION: wait for tx receipt
  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    error: confirmError,
  } = useWaitForTransactionReceipt({
    hash: hash as Hash | undefined,
    chainId: baseSepolia.id,
  });

  // Helper to invoke write
  const setGreeting = (newGreeting: string) => {
    const value = newGreeting.trim();
    if (!value) return;
    writeContract({
      address: GREETER_CONTRACT_ADDRESS,
      abi: GREETER_CONTRACT_ABI,
      functionName: 'setGreeting',
      args: [value],
      chainId: baseSepolia.id,
    });
  };

  return {
    // read
    greeting: data as string | undefined,
    isReading,
    refetchGreeting,
    readError,

    // write
    setGreeting,
    isWritePending,
    writeError,
    transactionHash: hash as Hash | undefined,

    // confirmation
    isConfirming,
    isConfirmed,
    confirmError,
  };
}
