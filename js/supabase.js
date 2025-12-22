// supabase.js
const supabaseUrl = 'https://crcncxcxroddtkcfanky.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNyY25jeGN4cm9kZHRrY2Zhbmt5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQ4Nzc0NDcsImV4cCI6MjA2MDQ1MzQ0N30.W2Ci4iR28exC9pWQdSRAG5_JcYgQDIFuwnYIVtbvRt4';
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// 暴露给全局使用
window.supabaseClient = supabaseClient;

