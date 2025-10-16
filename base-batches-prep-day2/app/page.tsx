// app/page.tsx
"use client";
import { useEffect, useState } from "react";
import styles from "./page.module.css";
import { Wallet } from "@coinbase/onchainkit/wallet";
import { useAccount, useBalance, useSignMessage } from "wagmi";
import { baseSepolia } from "viem/chains";
import type { Address } from "viem";
import { useGreeter } from "../src/contracts/hooks/useGreeter";

export default function Home() {
  const { address, isConnected, chain } = useAccount();

  const { data: balance } = useBalance({
    address: address as Address,
    chainId: baseSepolia.id,
    query: { enabled: !!address },
  });

  const { signMessage, data: signature, isPending } = useSignMessage();

  const [message, setMessage] = useState("Hello from Base Sepolia!");
  const [signedText, setSignedText] = useState<string | null>(null);

  const {
    greeting,
    refetchGreeting,
    readError,
    setGreeting,
    isWritePending,
    writeError,
    isConfirming,
    isConfirmed,
    confirmError,
    transactionHash, // <-- exposed by the hook
  } = useGreeter();

  const [newGreeting, setNewGreeting] = useState("");

  // Only "true" when chain is known AND matches Base Sepolia
  const isCorrectNetwork = !!chain && chain.id === baseSepolia.id;

  useEffect(() => {
    if (isConfirmed) {
      refetchGreeting();
      setNewGreeting("");
    }
  }, [isConfirmed, refetchGreeting]);

  const handleSetGreeting = () => {
    if (newGreeting.trim()) setGreeting(newGreeting);
  };

  const handleSign = async () => {
    try {
      setSignedText(null);
      await signMessage({ message });
      setSignedText(message);
    } catch {
      // error shown via wallet UI; keep UI clean
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.headerWrapper}>
        <Wallet />
      </header>

      <main className={styles.content}>
        <h1 className={styles.title}>Base Frontend Day 2</h1>

        {isConnected && address ? (
          <>
            {/* Network warning (only when chain is known) */}
            {chain && !isCorrectNetwork && (
              <div className={styles.errorMessage}>
                <p>⚠️ Wrong Network! Please switch to Base Sepolia in your wallet.</p>
                <p className={styles.networkInfo}>
                  Current: {chain?.name || "Unknown"} | Required: Base Sepolia (ChainId: {baseSepolia.id})
                </p>
              </div>
            )}

            {/* Address + Balance */}
            <section className={styles.card}>
              <p className={styles.label}>Connected Address</p>
              <p className={styles.address}>{address}</p>

              <div className={styles.balanceSection}>
                <p className={styles.label}>ETH Balance</p>
                <p className={styles.balance}>
                  {balance ? `${balance.formatted} ${balance.symbol}` : "—"}
                </p>
              </div>
            </section>

            {/* Sign Message */}
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Sign a Message (Gasless)</h2>

              <input
                className={styles.input}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter message to sign"
              />

              <button
                className={styles.button}
                onClick={handleSign}
                // Signing is local to the wallet; keep the network gate if you prefer:
                disabled={!isConnected || isPending /* || !isCorrectNetwork */}
              >
                {isPending ? "Signing…" : "Sign Message"}
              </button>

              {signedText && <p className={styles.signatureText}>{signedText}</p>}
              {signature && (
                <p className={styles.signatureHash}>
                  Signature: <span>{signature}</span>
                </p>
              )}
            </section>

            {/* Greeter Read */}
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Greeter Contract</h2>
              <div className={styles.greetingDisplay}>
                <p className={styles.label}>Current Greeting</p>
                <p className={styles.currentGreeting}>{greeting || "Loading..."}</p>
              </div>
            </section>

            {/* Greeter Write */}
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Update Greeting</h2>

              <input
                type="text"
                value={newGreeting}
                onChange={(e) => setNewGreeting(e.target.value)}
                className={styles.input}
                placeholder="Enter new greeting"
              />

              <button
                onClick={handleSetGreeting}
                disabled={
                  !isConnected ||
                  !isCorrectNetwork ||
                  isWritePending ||
                  isConfirming ||
                  !newGreeting.trim()
                }
                className={styles.button}
              >
                {isWritePending
                  ? "Sending Transaction..."
                  : isConfirming
                  ? "Confirming..."
                  : "Update Greeting"}
              </button>

              {transactionHash && (
                <div className={styles.transactionSection}>
                  <p className={styles.label}>Transaction Hash</p>
                  <a
                    href={`https://sepolia.basescan.org/tx/${transactionHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.txLink}
                  >
                    {transactionHash}
                  </a>
                </div>
              )}

              {isConfirmed && (
                <div className={styles.successMessage}>
                  <p>✅ Greeting updated successfully!</p>
                </div>
              )}

              {(writeError || confirmError) && (
                <div className={styles.errorMessage}>
                  <p>❌ Error: {writeError?.message || confirmError?.message}</p>
                </div>
              )}

              {readError && (
                <div className={styles.errorMessage}>
                  <p>❌ Failed to read contract. Check contract address and network.</p>
                </div>
              )}
            </section>
          </>
        ) : (
          <div className={styles.connectPrompt}>
            Connect your wallet to get started!
          </div>
        )}
      </main>
    </div>
  );
}
