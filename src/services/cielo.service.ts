import axios from 'axios';
import { config } from '../config';
import { CommonUtils } from '../utils/common.utils';
import { DeviceUtils } from '../utils/device.utils';
import { OrderUtils } from '../utils/order.utils';

type IEndpoint = {
    API: string;
    QUERY: string;
}

type ICardType = "CreditCard" | "DibitCard";
type IPaymentType = ICardType | "Pix";
type ICardBrand = "Visa" | "Master" | "ELO";
type ICardCore = {
    CardNumber: string;
    Holder: string;
    ExpirationDate: string;
    SecurityCode: string;
    Brand: ICardBrand;
}
type ICardInfo = ICardCore & {
    CardType: ICardType;
    SaveCard: boolean;
};

type ICustomer = {
    Name?: string;
    Identity?: string;
    IdentityType?: string;
    Email?: string;
    Birthdate?: string;
}

type IPayloadPaymentCore = {
    Type: ICardType;
    Amount: number;
    Currency: string;
    //! required for 'Mastercard'.
    InitiatedTransactionIndicator?: {
        Category: "C1" | "M1" | "M2";
        Subcategory: "CredentialsOnFile" | "StandingOrder" | "Subscription" | "Installment" | "PartialShipment" | "RelatedOrDelayedCharge" | "NoShow" | "Resubmission";
    }
}

type IPayloadPaymentCreditCard = IPayloadPaymentCore & {
    Installments: number;
    Capture?: boolean;
    Authenticate?: boolean;
    CreditCard?: ICardCore;
    Recurrent?: boolean;
}

type IPayloadPaymentDebitCard = IPayloadPaymentCore & {
    ReturnUrl?: string; // ! required for debit card payments.
    DebitCard?: ICardCore;
};

type IPayloadPaymentPix = {
    Type: string;
    Amount: number;
    Currency?: string;
};

type IPaymentPayload = {
    MerchantOrderId: string;
    Customer: ICustomer;
    Payment: IPayloadPaymentCreditCard | IPayloadPaymentDebitCard | IPayloadPaymentPix;
}

export class CieloService {
    ENDPOINT: { [key: string]: IEndpoint } = {
        sandbox: {
            API: "https://apisandbox.cieloecommerce.cielo.com.br",
            QUERY: "https://apiquerysandbox.cieloecommerce.cielo.com.br",
        },
        live: {
            API: "https://api.cieloecommerce.cielo.com.br",
            QUERY: "https://apiquery.cieloecommerce.cielo.com.br",
        },
    }
    ENV_LIVE = "live";
    ENV_SANDBOX = "sandbox";

    env = '';
    merchantId = '';
    merchantKey = '';
    urls: IEndpoint;

    constructor(merchantId: string = '', merchantKey: string = '', isLive: boolean = false) {
        this.env = isLive ? this.ENV_LIVE : this.ENV_SANDBOX;
        if (!!merchantId) this.merchantId = merchantId;
        if (!!merchantKey) this.merchantKey = merchantKey;

        this.urls = this.ENDPOINT[this.env];
    }

    isSandbox = () => {
        return this.env === this.ENV_SANDBOX;
    }

    isLive = () => {
        return this.env = this.ENV_LIVE;
    }

    private getMetaData = () => {
        return {
            MerchantId: this.merchantId,
            MerchantKey: this.merchantKey,
            'Content-Type': 'application/json',
        };
    }

    /**
     * ! Zero Auth
     * https://docs.cielo.com.br/ecommerce-cielo-en/reference/validate-card-with-zero-auth
     */
    validateCard = (card: ICardInfo) => {
        return axios.post(`${this.urls.API}/1/zeroauth`, card, {
            headers: this.getMetaData(),
        })
            .then((res: any) => res?.Valid === true);
    }

    createCardPayment = (payload: IPaymentPayload) => {
        return axios.post(`${this.urls.API}/1/sales`, payload,
            {
                headers: this.getMetaData(),
            });
    }
}