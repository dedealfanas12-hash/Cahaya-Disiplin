import react from '@vitejs/plugin-react'
export default {base:'./',plugins:[react()],build:{rollupOptions:{output:{manualChunks:{firebase:['firebase/app','firebase/auth','firebase/firestore']}}}}}
