import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { compare, hash } from 'bcrypt';


@Injectable()
export class SecurityService{
    constructor(private configService: ConfigService){}
    
    generatEncryption = async(plainText: string): Promise<string>=>{
        const iv = randomBytes(Number(this.configService.get('IV_LENGTH')))
        const chipherIV = createCipheriv('aes-256-cbc',String(this.configService.get('ENCRYPTION_SECRET_KEY')),iv)
        let cipherText = chipherIV.update(plainText , 'utf-8' , 'hex')
        cipherText += chipherIV.final('hex')
        return `${iv.toString('hex')}:${cipherText}`
    }

    generateDecryption = async(cipherText : string):Promise<string>=>{
        const [iv , encryptedData] = cipherText.split(':') || []
        if (!iv || !encryptedData) {
            throw new BadRequestException('Fail to Encrypt');
        }
        const ivLIKEBinary = Buffer.from(iv , 'hex')
        const dechipherIV = createDecipheriv('aes-256-cbc',String(this.configService.get('ENCRYPTION_SECRET_KEY')),ivLIKEBinary)
        let plainText = dechipherIV.update(encryptedData , 'hex' , 'utf-8')
        plainText += dechipherIV.final('utf-8')
        return plainText
    }

    generateHsh = async(plainText: string, salt: number = Number(this.configService.get('SALT_ROUND'))):Promise<string>=>{
        return await hash(plainText , salt)
    }

    compareHash = async(plainText: string,cipherText: string): Promise<boolean>=>{
        return await compare(plainText , cipherText)
    }
}