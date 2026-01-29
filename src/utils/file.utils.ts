import fs from 'fs';
import path from 'path';

export class FileUtils {
  confirmPath = (parent: string, name: string) => {
    try {
      const dirPath = path.join(parent, name);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath);
      }
      return dirPath;
    } catch (error) {
      return false;
    }
  }

  delete = (target: string) => {
    return new Promise((resolve, reject) => {
      fs.unlink(target, err => {
        err ? reject(err) : resolve(true);
      })
    })
  }

  readFile = (src: string) => {
    return fs.readFileSync(src);
  }

  write = (dest: string, data: any) => {
    fs.writeFileSync(dest, data);
  }
}