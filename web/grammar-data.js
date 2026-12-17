"use strict";

const grammarSituations = [
  {id:"daily", label:"Đời sống", question:"Bạn đang nói về thói quen, việc tạm thời hay cuộc hẹn?",
    examples:[
      ["Thói quen", "Present Simple", "I study English for 20 minutes every morning.", "Mỗi sáng mình học tiếng Anh 20 phút."],
      ["Việc tạm thời", "Present Continuous", "I’m studying at the library this week.", "Tuần này mình đang học ở thư viện."],
      ["Cuộc hẹn đã chốt", "Present Continuous", "I’m meeting my study partner at six tomorrow.", "Mai mình hẹn gặp bạn học lúc sáu giờ."]
    ],
    tip:"Cả hai câu đều dùng am/is/are + V-ing. “This week” đặt việc trong giai đoạn hiện tại. “Tomorrow at six” cho biết thời gian của cuộc hẹn đã chốt."},
  {id:"research", label:"Dự án AI", question:"Bạn muốn báo kết quả, thời lượng hay kể lại thí nghiệm?",
    examples:[
      ["Kết quả tính đến giờ", "Present Perfect", "I’ve labelled 200 images so far.", "Tính đến giờ mình đã gán nhãn 200 ảnh."],
      ["Hoạt động kéo dài đến giờ", "Present Perfect Continuous", "I’ve been labelling images for two hours.", "Mình đã gán nhãn ảnh suốt hai tiếng nay."],
      ["Mốc quá khứ đã khép lại", "Past Simple", "I labelled 200 images yesterday.", "Hôm qua mình đã gán nhãn 200 ảnh."]
    ],
    tip:"Khi cập nhật tiến độ, chọn điều người nghe cần: 200 ảnh là sản lượng, còn hai tiếng là thời lượng. Với mốc đã kết thúc như yesterday, dùng quá khứ đơn."},
  {id:"ielts", label:"IELTS", question:"Bạn đang mô tả dữ liệu, đọc biểu đồ hay đưa ra dự báo?",
    examples:[
      ["Biểu đồ đang ở trước mắt", "Present Simple", "The chart shows the proportion of journeys made by bus.", "Biểu đồ cho thấy tỷ lệ chuyến đi bằng xe buýt."],
      ["Số liệu ở một năm đã qua", "Past Simple", "The proportion rose from 20% to 35% between 2010 and 2020.", "Tỷ lệ tăng từ 20% lên 35% trong giai đoạn 2010–2020."],
      ["Dự báo ghi trên biểu đồ", "Cấu trúc dự báo", "The proportion is projected to reach 40% by 2030.", "Theo dự báo, tỷ lệ sẽ đạt 40% vào năm 2030."]
    ],
    tip:"Trong Writing Task 1, mốc thời gian của số liệu quyết định cách chia động từ. Câu mở bài và câu mô tả dữ liệu trong cùng một đoạn có thể dùng hai dạng khác nhau."},
  {id:"plans", label:"Kế hoạch", question:"Bạn vừa quyết định, đã có dự định hay đã sắp lịch?",
    examples:[
      ["Vừa quyết định", "will + V", "You need the file? I’ll send it now.", "Bạn cần tệp à? Mình sẽ gửi ngay."],
      ["Có dự định từ trước", "be going to + V", "I’m going to test two models this weekend.", "Mình định thử hai mô hình vào cuối tuần này."],
      ["Đã sắp lịch với người khác", "Present Continuous", "I’m meeting my supervisor at 9 on Monday.", "Mình có hẹn gặp người hướng dẫn lúc 9 giờ thứ Hai."],
      ["Lịch cố định", "Present Simple", "The seminar starts at 9 on Monday.", "Hội thảo bắt đầu lúc 9 giờ thứ Hai."]
    ],
    tip:"Trong hội thoại, một số cách nói có thể dùng cho cùng một sự kiện. Chọn theo thông tin bạn muốn nhấn mạnh. Going to cũng diễn tả dự đoán có dấu hiệu hiện tại, như khi thấy mây đen."}
];

const grammarForms = [
  {time:"Hiện tại", rows:[
    ["Present Simple","S + V / V-s/es","Thói quen, sự thật, trạng thái ổn định hoặc lịch cố định.","I review vocabulary after dinner.","Mình ôn từ vựng sau bữa tối."],
    ["Present Continuous","S + am/is/are + V-ing","Việc đang diễn ra, tình huống tạm thời hoặc cuộc hẹn đã sắp xếp.","I’m checking the masks right now.","Mình đang kiểm tra các mặt nạ phân đoạn ngay lúc này."],
    ["Present Perfect","S + have/has + V3","Kinh nghiệm, kết quả đến hiện tại hoặc trạng thái bắt đầu trước đây và vẫn còn.","I’ve saved the results, so you can read them now.","Mình đã lưu kết quả, nên giờ bạn có thể đọc."],
    ["Present Perfect Continuous","S + have/has been + V-ing","Nhấn mạnh hoạt động hoặc thời lượng tính đến hiện tại. Hoạt động có thể vẫn tiếp diễn hoặc vừa dừng.","I’ve been testing the new model since nine.","Mình đã thử mô hình mới từ chín giờ đến giờ."]
  ]},
  {time:"Quá khứ", rows:[
    ["Past Simple","S + V2","Sự việc trong giai đoạn quá khứ đã khép lại, kể cả khi mốc thời gian chỉ được ngầm hiểu.","I sent the report yesterday.","Hôm qua mình đã gửi báo cáo."],
    ["Past Continuous","S + was/were + V-ing","Việc đang diễn ra tại một mốc trong quá khứ hoặc làm bối cảnh cho sự kiện khác.","I was training the model when the power went out.","Mình đang huấn luyện mô hình thì mất điện."],
    ["Past Perfect","S + had + V3","Nhìn lùi từ một mốc trong quá khứ để nói việc đã xảy ra trước đó.","I had saved a checkpoint before the power went out.","Mình đã lưu một checkpoint trước khi mất điện."],
    ["Past Perfect Continuous","S + had been + V-ing","Nhấn mạnh hoạt động hay thời lượng dẫn tới một mốc quá khứ.","We had been training for two hours when the server stopped.","Nhóm mình đã huấn luyện suốt hai tiếng thì máy chủ dừng."]
  ]},
  {time:"Tương lai", rows:[
    ["Future Simple","S + will + V","Dự đoán, lời hứa, đề nghị hoặc quyết định ngay lúc nói.","I’ll send you the chart after class.","Mình sẽ gửi biểu đồ cho bạn sau buổi học."],
    ["Future Continuous","S + will be + V-ing","Việc dự kiến đang diễn ra tại một thời điểm tương lai.","At 8 tomorrow, I’ll be taking a mock IELTS test.","Mai lúc 8 giờ mình sẽ đang làm bài thi thử IELTS."],
    ["Future Perfect","S + will have + V3","Việc dự kiến hoàn thành chậm nhất vào một mốc tương lai.","By Friday, I’ll have annotated all 500 images.","Đến thứ Sáu, mình sẽ gán nhãn xong cả 500 ảnh."],
    ["Future Perfect Continuous","S + will have been + V-ing","Nhấn mạnh tổng thời lượng của hoạt động tính đến một mốc tương lai.","By June, I’ll have been working on the project for six months.","Đến tháng Sáu, mình sẽ làm dự án này được sáu tháng."]
  ]}
];

const grammarQuestions = [
  {name:"Present Simple", scene:"Bạn nói về lịch học lặp lại mỗi sáng.", sentence:"I ___ English before breakfast every day.", choices:["am studying","study","studied"], correct:1, why:"Trong tình huống này, every day diễn tả một thói quen hiện tại, nên dùng study."},
  {name:"Present Continuous", scene:"Bạn đang bận ngay lúc đồng đội gọi.", sentence:"I can’t talk now. I ___ the dataset.", choices:["check","checked","am checking"], correct:2, why:"Việc kiểm tra đang diễn ra lúc nói, nên dùng am checking."},
  {name:"Present Perfect", scene:"Bạn báo nhóm biết đã có 200 ảnh sẵn sàng để dùng. Bạn muốn nhấn mạnh số ảnh tính đến giờ.", sentence:"I ___ 200 images so far.", choices:["have labelled","had labelled","am labelling"], correct:0, why:"So far kéo mốc thời gian đến hiện tại. Have labelled cho biết kết quả đã đạt được."},
  {name:"Present Perfect Continuous", scene:"Bạn bắt đầu gán nhãn lúc 8 giờ, bây giờ vẫn làm. Bạn muốn nhấn mạnh quá trình kéo dài.", sentence:"I ___ images since eight.", choices:["was labelling","have been labelling","labelled"], correct:1, why:"Hoạt động bắt đầu trước đây và còn tiếp diễn. Have been labelling nhấn mạnh quá trình đến hiện tại."},
  {name:"Past Simple", scene:"Bạn viết Task 1 về giai đoạn 2010–2020, đã kết thúc.", sentence:"Bus use ___ from 20% to 35% between 2010 and 2020.", choices:["has risen","will rise","rose"], correct:2, why:"Giai đoạn 2010–2020 đã khép lại. Rose là dạng quá khứ của rise."},
  {name:"Past Continuous", scene:"Cuộc gọi đến đúng lúc bạn đang chạy thí nghiệm.", sentence:"I ___ an experiment when Linh called.", choices:["was running","run","am running"], correct:0, why:"Was running là hành động đang diễn ra lúc Linh gọi. Called là sự kiện xảy ra trong bối cảnh đó."},
  {name:"Past Perfect", scene:"Bạn muốn làm rõ rằng việc lưu checkpoint xảy ra trước lần mất điện hôm qua.", sentence:"By the time the power went out, I ___ a checkpoint.", choices:["will have saved","had saved","have saved"], correct:1, why:"Mất điện là mốc quá khứ. Had saved đưa việc lưu tệp về trước mốc đó."},
  {name:"Past Perfect Continuous", scene:"Bạn giải thích vì sao laptop nóng lúc máy chủ dừng. Hãy nhấn mạnh hai tiếng huấn luyện dẫn tới lúc đó.", sentence:"When the server stopped, we ___ the model for two hours.", choices:["are training","will have been training","had been training"], correct:2, why:"Had been training nói về quá trình kéo dài tới mốc trong quá khứ."},
  {name:"Future Simple", scene:"Bạn vừa nghe bạn học báo chưa có tài liệu và lập tức nhận gửi.", sentence:"No problem. I ___ you the notes right now.", choices:["’ll send","had sent","sent"], correct:0, why:"Will diễn tả quyết định hoặc lời đề nghị ngay tại thời điểm nói."},
  {name:"Future Continuous", scene:"Ngày mai lúc 8 giờ bạn sẽ đang thi và sẽ trả lời tin nhắn sau.", sentence:"At eight tomorrow, I ___ a mock test.", choices:["have taken","will be taking","took"], correct:1, why:"Will be taking đặt người nghe vào đúng thời điểm bài thi đang diễn ra."},
  {name:"Future Perfect", scene:"Bạn báo hạn hoàn thành cho nhóm, nhấn mạnh cả 500 ảnh sẽ xong chậm nhất thứ Sáu.", sentence:"By Friday, I ___ all 500 images.", choices:["had annotated","will be annotating","will have annotated"], correct:2, why:"By Friday là hạn hoàn thành trong tương lai. Will have annotated nhấn mạnh kết quả 500 ảnh hoàn tất trước hoặc đúng hạn."},
  {name:"Future Perfect Continuous", scene:"Bạn vẫn tiếp tục dự án đến tháng Sáu và muốn nói lúc ấy đã làm được bao lâu.", sentence:"By June, I ___ on the project for six months.", choices:["will have been working","will be working","had been working"], correct:0, why:"Will have been working đo tổng thời lượng của quá trình tới mốc tương lai là tháng Sáu."}
];

