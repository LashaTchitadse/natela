declare module "circular-natal-horoscope-js" {
  // ბიბლიოთეკას ოფიციალური ტიპები არ აქვს — მინიმალური დეკლარაცია.
  export class Origin {
    constructor(args: {
      year: number;
      month: number; // 0 = იანვარი
      date: number;
      hour: number;
      minute: number;
      latitude: number;
      longitude: number;
    });
    timezone: { name: string };
    localTimeFormatted: string;
    utcTimeFormatted: string;
  }

  export class Horoscope {
    constructor(args: {
      origin: Origin;
      houseSystem?: string;
      zodiac?: string;
      aspectPoints?: string[];
      aspectWithPoints?: string[];
      aspectTypes?: string[];
      customOrbs?: Record<string, number>;
      language?: string;
    });
    // runtime-ს დანარჩენ ველებს `any`-ით ვწვდებით
    [key: string]: unknown;
  }
}
