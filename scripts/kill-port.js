// 清理指定端口的脚本
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const PORT = 8080;

async function killPort() {
  try {
    console.log(`正在检查端口 ${PORT}...`);
    
    // Windows 系统
    if (process.platform === 'win32') {
      // 查找占用端口的进程
      const { stdout } = await execAsync(`netstat -ano | findstr :${PORT}`);
      
      if (stdout) {
        // 提取 PID (最后一列)
        const lines = stdout.trim().split('\n');
        const pids = new Set();
        
        for (const line of lines) {
          const match = line.match(/LISTENING\s+(\d+)/);
          if (match) {
            pids.add(match[1]);
          }
        }
        
        // 关闭所有占用端口的进程
        for (const pid of pids) {
          try {
            await execAsync(`taskkill /F /PID ${pid}`);
            console.log(`✓ 已关闭进程 PID: ${pid}`);
          } catch (err) {
            console.log(`✗ 无法关闭进程 PID: ${pid}`);
          }
        }
      } else {
        console.log(`✓ 端口 ${PORT} 未被占用`);
      }
    } else {
      // Unix/Linux/Mac 系统
      try {
        const { stdout } = await execAsync(`lsof -ti:${PORT}`);
        if (stdout) {
          const pids = stdout.trim().split('\n');
          for (const pid of pids) {
            await execAsync(`kill -9 ${pid}`);
            console.log(`✓ 已关闭进程 PID: ${pid}`);
          }
        } else {
          console.log(`✓ 端口 ${PORT} 未被占用`);
        }
      } catch (err) {
        console.log(`✓ 端口 ${PORT} 未被占用`);
      }
    }
    
    console.log('端口清理完成!\n');
  } catch (error) {
    console.error('清理端口时出错:', error.message);
  }
}

killPort();
