export type CastMember = {name:string;role:string;initials:string};
export type AwardItem = {event:string;result:string;category:string};
export type MovieExtra = {
  director:string;
  country:string;
  language:string;
  ageRating:string;
  tags:string[];
  cast:CastMember[];
  crew:string[];
  writers:string[];
  productionCompanies:string[];
  awards:AwardItem[];
  releaseDate:string;
  runtimeMinutes:number;
};

export const movieDetails:Record<string,MovieExtra> = {
 '1': {
  director:'دنی ویلنوو',country:'آمریکا / کانادا',language:'انگلیسی',ageRating:'۱۳+',
  releaseDate:'۱ مارس ۲۰۲۴',runtimeMinutes:166,
  tags:['علمی‌تخیلی','ماجراجویی','درام'],
  cast:[
   {name:'تیموتی شالامه',role:'پل آتریدیس',initials:'TC'},
   {name:'زندیا',role:'چانی',initials:'Z'},
   {name:'ربکا فرگوسن',role:'لیدی جسیکا',initials:'RF'},
   {name:'خاویر باردم',role:'استیلگار',initials:'JB'}
  ],
  writers:['دنی ویلنوو','جان اسپیتس'],
  productionCompanies:['Legendary Pictures'],
  awards:[
   {event:'جوایز اسکار ۲۰۲۵',result:'نامزد',category:'بهترین فیلم‌برداری'},
   {event:'جوایز اسکار ۲۰۲۵',result:'نامزد',category:'بهترین جلوه‌های ویژه'}
  ],
  crew:['کارگردان: دنی ویلنوو','موسیقی: هانس زیمر','فیلم‌برداری: گرگ فریزر']
 },
 '2': {
  director:'کریستوفر نولان',country:'آمریکا / بریتانیا',language:'انگلیسی',ageRating:'۱۶+',
  releaseDate:'۲۱ ژوئیه ۲۰۲۳',runtimeMinutes:180,
  tags:['درام','تاریخی','زندگی‌نامه'],
  cast:[
   {name:'کیلین مورفی',role:'جی. رابرت اوپنهایمر',initials:'CM'},
   {name:'امیلی بلانت',role:'کیتی اوپنهایمر',initials:'EB'},
   {name:'رابرت داونی جونیور',role:'لوئیس استراوس',initials:'RD'},
   {name:'مت دیمون',role:'لسلی گرووز',initials:'MD'}
  ],
  writers:['کریستوفر نولان'],
  productionCompanies:['Syncopy','Atlas Entertainment'],
  awards:[
   {event:'جوایز اسکار ۲۰۲۴',result:'برنده',category:'بهترین فیلم'},
   {event:'جوایز اسکار ۲۰۲۴',result:'برنده',category:'بهترین کارگردانی'},
   {event:'جوایز اسکار ۲۰۲۴',result:'برنده',category:'بهترین بازیگر نقش اول مرد'},
   {event:'جوایز اسکار ۲۰۲۴',result:'برنده',category:'بهترین بازیگر نقش مکمل مرد'}
  ],
  crew:['کارگردان: کریستوفر نولان','موسیقی: لودویگ گورانسون','فیلم‌برداری: هویته ون هویتما']
 },
 '3': {
  director:'کریستوفر نولان',country:'آمریکا / بریتانیا',language:'انگلیسی',ageRating:'۱۳+',
  releaseDate:'۷ نوامبر ۲۰۱۴',runtimeMinutes:169,
  tags:['ماجراجویی','علمی‌تخیلی','درام'],
  cast:[
   {name:'متیو مک‌کانهی',role:'کوپر',initials:'MM'},
   {name:'آن هتوی',role:'برند',initials:'AH'},
   {name:'جسیکا چستین',role:'مورف',initials:'JC'},
   {name:'مایکل کین',role:'پروفسور برند',initials:'MC'}
  ],
  writers:['کریستوفر نولان','جاناتان نولان'],
  productionCompanies:['Paramount Pictures','Warner Bros. Pictures','Legendary Pictures','Syncopy'],
  awards:[
   {event:'جوایز اسکار ۲۰۱۵',result:'برنده',category:'بهترین جلوه‌های ویژه'},
   {event:'جوایز اسکار ۲۰۱۵',result:'نامزد',category:'بهترین موسیقی متن'}
  ],
  crew:['کارگردان: کریستوفر نولان','موسیقی: هانس زیمر','فیلم‌برداری: هویته ون هویتما']
 },
 '4': {
  director:'مت ریوز',country:'آمریکا',language:'انگلیسی',ageRating:'۱۶+',
  releaseDate:'۴ مارس ۲۰۲۲',runtimeMinutes:176,
  tags:['اکشن','جنایی','درام'],
  cast:[
   {name:'رابرت پتینسون',role:'بروس وین / بتمن',initials:'RP'},
   {name:'زوئی کراویتز',role:'سلینا کایل',initials:'ZK'},
   {name:'پل دینو',role:'ریدلر',initials:'PD'},
   {name:'جفری رایت',role:'جیم گوردون',initials:'JW'}
  ],
  writers:['مت ریوز','پیتر کریگ'],
  productionCompanies:['DC Films','6th & Idaho','Dylan Clark Productions'],
  awards:[
   {event:'جوایز اسکار ۲۰۲۳',result:'نامزد',category:'بهترین جلوه‌های ویژه'},
   {event:'جوایز اسکار ۲۰۲۳',result:'نامزد',category:'بهترین صدا'},
   {event:'جوایز اسکار ۲۰۲۳',result:'نامزد',category:'بهترین چهره‌پردازی و آرایش مو'}
  ],
  crew:['کارگردان: مت ریوز','موسیقی: مایکل جاکینو','فیلم‌برداری: گرگ فریزر']
 }
};
