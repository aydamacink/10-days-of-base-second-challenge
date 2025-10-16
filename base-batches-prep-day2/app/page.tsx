"use client";
import {useState, useEffect} from "react";
import Image from "next/image";
import styles from "./page.module.css";
import { Wallet } from "@coinbase/onchainkit/wallet";
import {useAccount, useBalance, useSignMessage } from "wagmi";

export default function Home() {
  const {address, isConnected, chain} = useAccount();
  const {data:balance} = useBalance({address});
  const {signMessage, data:signatur, isPending: isSignPending} = useSignMessage();

  const isCorrectNetwork = chain?.id === 84532;
  return (
    <div className={styles.container}>
      <header className={styles.headerWrapper}>
        <Wallet />
      </header>

      <div className ={styles.content}>
        <h1 className={styles.title}>Base Batch 2</h1>
          {isConnected && address && (
            <div className={styles.section}>
              {!isCorrectNetwork && (
                <div className={styles.errorMessage}>
                  <p>⚠️ Wrong Network! Please switch to Base Sepolia in your wallet</p>
                  <p className={styles.networkInfo}>Current: {chain?.name || 'unknown'} Required: Base Sepolia (ChainId: 84532)</p>
                </div>
              )}
            </div>
          )}
        </div>
    </div>
  );
}
