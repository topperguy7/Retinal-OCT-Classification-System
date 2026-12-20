import express ,{ Router, Request } from 'express';
import multer, { FileFilterCallback } from 'multer'
import predict from '../controllers/predict.controller.js';

const router:Router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {fileSize: 10 * 1024 * 1024},
  fileFilter: (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
  ) => {
    const allowed = ['image/jpeg', 'image/png'];
    if(allowed.includes(file.mimetype)){
      cb(null, true);
    } else{
      cb(new Error('Only jpeg and png OCT scans are supported.'));
    }
  },
})

router.post('/predict', upload.single('image'), predict);

export default router;