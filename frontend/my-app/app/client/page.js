"use client"
import { useUser } from '@clerk/nextjs';
import React from 'react'

const Client = () => {
    const { isLoaded, isSignedIn, user } = useUser();

  if (!isLoaded || !isSignedIn) {
    // Handle loading state
    return null;
  }
  return (
    <div className='full flex flex-col  items-center justify-center text-2xl'>
      Hello,{user.firstName} Welcome to clerk
    </div>
  )
}

export default Client
