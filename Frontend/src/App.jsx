
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react'



function App() {
  return (
    <div>
     
       <h1  className='text-4xl text-red bg-amber-600'>my app</h1>
       <header>
        <Show when="signed-out">
          <SignInButton />
          <SignUpButton />
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </header>
     
    </ div>
  )
}

export default App
