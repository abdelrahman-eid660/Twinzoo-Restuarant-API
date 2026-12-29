import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VerifyOTPTemplateParams } from '../types';

@Injectable()
export class VerifyOTPTemplate {
  private APPLICATION_NAME!: string;
  private FACEBOOK_LINK!: string;
  private INSTAGRAM_LINK!: string;
  private TWITER_LINK!: string;

  constructor(private readonly configService: ConfigService) {
    this.APPLICATION_NAME =
      this.configService.get<string>('APPLICATION_NAME') || 'Restaurant';

    this.FACEBOOK_LINK = this.configService.get<string>('FACEBOOK_LINK') || '';

    this.INSTAGRAM_LINK =
      this.configService.get<string>('INSTAGRAM_LINK') || '';

    this.TWITER_LINK = this.configService.get<string>('TWITER_LINK') || '';
  }

  // ================= HTML TEMPLATE =================
  verifyOTPTemplate({code,title = 'Verify Your Account',expiredTime = 10}: VerifyOTPTemplateParams): string {
    const year = new Date().getFullYear();
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="light" />
        <title>${title} | ${this.APPLICATION_NAME}</title>
      </head>

      <body style=" margin:0; padding:0; background-color:#f5f1eb; font-family:Arial,Helvetica,sans-serif;">

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  border="0"
  style="background-color:#f5f1eb;padding:35px 12px;"
>
<tr>
<td align="center">

  <!-- MAIN CONTAINER -->

  <table
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    style="
      max-width:580px;
      background-color:#ffffff;
      border-radius:18px;
      overflow:hidden;
    "
  >

    <!-- HEADER -->

    <tr>
      <td
        align="center"
        style="
          background-color:#171717;
          padding:35px 20px 30px;
          border-bottom:4px solid #d69b45;
        "
      >

        <div style="
          font-size:34px;
          margin-bottom:12px;
        ">
          🍽️
        </div>

        <h1 style="
          margin:0;
          color:#ffffff;
          font-size:27px;
          font-weight:800;
          letter-spacing:1px;
        ">
          ${this.APPLICATION_NAME}
        </h1>

        <p style="
          margin:10px 0 0;
          color:#d69b45;
          font-size:12px;
          letter-spacing:3px;
          text-transform:uppercase;
        ">
          Delicious Moments
        </p>

      </td>
    </tr>

    <!-- BODY -->

    <tr>
      <td
        align="center"
        style="padding:40px 25px 35px;"
      >

        <p style="
          margin:0 0 12px;
          color:#d69b45;
          font-size:12px;
          font-weight:bold;
          letter-spacing:2px;
          text-transform:uppercase;
        ">
          Welcome to our restaurant
        </p>

        <h2 style="
          margin:0;
          color:#222222;
          font-size:25px;
          font-weight:800;
        ">
          ${title}
        </h2>

        <p style="
          margin:15px 0 0;
          color:#777777;
          font-size:14px;
          line-height:25px;
        ">
          We're happy to have you with us!
          Please use the verification code below
          to complete your request.
        </p>

        <!-- OTP SECTION -->

        <table
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          style="
            margin-top:30px;
            background-color:#faf7f2;
            border:1px solid #eee3d3;
            border-radius:14px;
          "
        >
          <tr>
            <td align="center" style="padding:25px 15px;">

              <p style="
                margin:0 0 15px;
                color:#777777;
                font-size:12px;
                font-weight:bold;
                letter-spacing:2px;
              ">
                YOUR VERIFICATION CODE
              </p>

              <div style="
                display:inline-block;
                padding:15px 22px;
                background-color:#ffffff;
                border:1px dashed #d69b45;
                border-radius:10px;
                color:#171717;
                font-size:34px;
                font-weight:800;
                letter-spacing:9px;
                font-family:Arial,Helvetica,sans-serif;
              ">
                ${code}
              </div>

              <p style="
                margin:18px 0 0;
                color:#888888;
                font-size:12px;
              ">
                This code will expire in
                <strong style="color:#d18b2e;">
                  ${expiredTime} minutes
                </strong>
              </p>

            </td>
          </tr>
        </table>

        <!-- SECURITY NOTICE -->

        <table
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          style="margin-top:25px;"
        >
          <tr>
            <td align="center">

              <p style="
                margin:0;
                color:#999999;
                font-size:12px;
                line-height:21px;
              ">
                🔒 For your security, never share this code
                with anyone, including our staff.
              </p>

            </td>
          </tr>
        </table>

        <p style="
          margin:25px 0 0;
          color:#777777;
          font-size:13px;
          line-height:22px;
        ">
          If you didn't request this code,
          you can safely ignore this email.
        </p>

      </td>
    </tr>

    <!-- FOOTER -->

    <tr>
      <td
        align="center"
        style="
          background-color:#171717;
          padding:28px 20px;
        "
      >

        <p style="
          margin:0;
          color:#d69b45;
          font-size:16px;
          font-weight:bold;
        ">
          ${this.APPLICATION_NAME}
        </p>

        <p style="
          margin:10px 0 20px;
          color:#aaaaaa;
          font-size:12px;
        ">
          Good Food. Great Moments.
        </p>

        <!-- SOCIAL LINKS -->

        <table
          cellpadding="0"
          cellspacing="0"
          border="0"
          align="center"
        >
          <tr>

            ${
              this.FACEBOOK_LINK
                ? `
            <td style="padding:0 8px;">
              <a
                href="${this.FACEBOOK_LINK}"
                target="_blank"
                style="
                  color:#d69b45;
                  text-decoration:none;
                  font-size:12px;
                "
              >
                Facebook
              </a>
            </td>
            `
                : ''
            }

            ${
              this.INSTAGRAM_LINK
                ? `
            <td style="padding:0 8px;">
              <a
                href="${this.INSTAGRAM_LINK}"
                target="_blank"
                style="
                  color:#d69b45;
                  text-decoration:none;
                  font-size:12px;
                "
              >
                Instagram
              </a>
            </td>
            `
                : ''
            }

            ${
              this.TWITER_LINK
                ? `
            <td style="padding:0 8px;">
              <a
                href="${this.TWITER_LINK}"
                target="_blank"
                style="
                  color:#d69b45;
                  text-decoration:none;
                  font-size:12px;
                "
              >
                Twitter
              </a>
            </td>
            `
                : ''
            }

          </tr>
        </table>

        <div style="
          height:1px;
          background-color:#333333;
          margin:22px 0 18px;
        "></div>

        <p style="
          margin:0;
          color:#777777;
          font-size:11px;
          line-height:20px;
        ">
          © ${year} ${this.APPLICATION_NAME}.
          All rights reserved.
        </p>

        <p style="
          margin:5px 0 0;
          color:#666666;
          font-size:10px;
        ">
          Made with ❤️ for food lovers.
        </p>

      </td>
    </tr>

  </table>

  <!-- OUTSIDE FOOTER -->

  <p style="
    margin:20px 0 0;
    color:#999999;
    font-size:11px;
    text-align:center;
  ">
    Thank you for choosing ${this.APPLICATION_NAME}
  </p>

</td>
</tr>
</table>

</body>
</html>
`;
  }
}
