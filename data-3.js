C.mods.push({id:'m7', name:'Production Quality', color:'#3aa6a0', lessons:[
{id:'observability', t:'Đọc Log & Dashboard cho QA', d:'Log và dashboard là đôi mắt của QA ở production. Biết đọc chúng, bug report đổi từ "app chậm" thành "chậm ở bước tính giá khi giỏ có nhiều sản phẩm".', min:12, lvl:'Intermediate',
 role:'Đọc dashboard, log và trace;Viết bug report production có số liệu;Thêm case từ production vào bộ test|Dev/SRE dựng dashboard, báo động và test canh gác',
 m:['THỜI GIAN CHỜ','TỶ LỆ LỖI','MỤC TIÊU','THỜI GIAN PHÁT HIỆN'], mv:'0.4 giây|0.3%|< 0.8 giây|—',
 n:'u:Users:users:y:0:4;api:API:app:b:4:4;svc:Tính giá:cloud:o:8:2;db:DB:db:p:8:6;obs:Log + Dashboard:chart:g:4:0',
 z:'', e:'u>api,api>svc,api>db,api>obs',
 learn:['Log, chỉ số và trace là gì','Dùng trace để thấy chậm ở đâu','Mục tiêu chất lượng đo được (SLO)','Test tự động chạy định kỳ trên production','Dùng AI để tóm tắt log dài'],
 q:{q:'Bug report nào từ production hữu ích nhất cho dev?',o:['"App chậm, nhờ check"','"Checkout chậm từ 14h, giỏ 40 sản phẩm mất 2.1 giây, kèm trace ID và ảnh dashboard"','"Khách phàn nàn nhiều"','"Chắc do mạng"'],a:1,x:'Thời điểm, điều kiện tái hiện, số đo và trace giúp dev đi thẳng tới chỗ lỗi.'},
 steps:[
 {t:'Chậm', h:'"App chậm" là một bug report tệ', b:'Người dùng phàn nàn checkout chậm. Ở staging không tái hiện được. Dashboard cho thấy: những lần checkout chậm nhất đã tăng từ 0.4 giây lên 2.1 giây.', k:'Bug production thường không tái hiện được ở môi trường test. Phải nhìn vào dữ liệu thật.', f:'u>api,api>svc!', s:'api=warn', m:'2.1 giây|0.3%|< 0.8 giây|3 giờ', tag:'PROBLEM'},
 {t:'Trace', h:'Đọc trace', b:'Trace giống nhật ký hành trình của một request: đi qua những đâu, mỗi chỗ mất bao lâu. Request chậm mất 1.8 giây ở bước tính giá, vì hệ thống hỏi database 40 lần cho giỏ hàng 40 sản phẩm, thay vì một lần.\nQA đính kèm trace vào bug. Dev biết ngay chỗ cần sửa.', k:'Trace chỉ ra chính xác thời gian đi đâu. Bug report có trace tiết kiệm hàng giờ đoán mò.', w:'~Bước tính giá: 40 lần gọi DB', f:'api>obs*,svc>db!', s:'svc=bug,obs=hi', g:'svc=40 lần gọi DB', m:'2.1 giây|0.3%|< 0.8 giây|20 phút', tag:'SOLUTION'},
 {t:'Mục tiêu', h:'Mục tiêu và test canh gác', b:'Cả đội đặt mục tiêu (SLO): 95% lần checkout xong dưới 0.8 giây. Một test tự động đi luồng checkout mỗi 5 phút trên production (synthetic monitoring). Vượt mục tiêu thì báo động.', k:'Test canh gác là E2E test chạy mãi mãi trên production.', w:'+Mục tiêu < 0.8 giây|+Test canh gác mỗi 5 phút', f:'obs>api', s:'svc=ok,obs=ok', m:'0.38 giây|0.2%|< 0.8 giây|5 phút', tag:'SOLUTION'},
 {t:'Recap', h:'QA đọc được production', b:'QA thêm case "giỏ hàng 40 sản phẩm" vào bộ test hiệu năng. Bài học: dữ liệu test phải giống production về kích thước, không chỉ đúng về nội dung.', k:'Senior QA đóng vòng lặp: bug production trở thành test trước khi deploy.', f:'u>api~,api>svc~,api>db~', s:'api=ok,svc=ok,db=ok,obs=ok', m:'0.38 giây|0.2%|< 0.8 giây|5 phút', tag:'RECAP'}
 ]},
{id:'rca', t:'Incident & RCA', d:'Sự cố là dữ liệu quý nhất về chất lượng. Phân tích nguyên nhân gốc không đổ lỗi và biến bài học thành thay đổi hệ thống.', min:11, lvl:'Advanced',
 role:'Dẫn dắt 5 Whys;Biến sự cố thành test;Theo dõi action item tới khi xong|Mỗi action item có một owner cụ thể',
 m:['THỜI GIAN SỰ CỐ','NGUYÊN NHÂN','ACTION ITEM','LẶP LẠI'], mv:'47 phút|?|0|?',
 n:'inc:Incident:bug:r:0:4;why:5 Whys:doc:y:4:4;sys:Lỗ hổng quy trình:gate:o:8:2;act:Action items:test:g:8:6;kb:Knowledge base:db:p:11:4',
 z:'', e:'inc>why,why>sys,why>act,act>kb',
 learn:['Blameless postmortem','5 Whys đến tầng hệ thống','Phân biệt trigger và root cause','Action item có owner và hạn','Biến sự cố thành test'],
 q:{q:'Root cause tốt thường nằm ở đâu?',o:['Người gõ sai lệnh','Quy trình hoặc hệ thống cho phép lỗi đó lọt qua','Thời tiết','Khách hàng'],a:1,x:'Con người luôn mắc lỗi; câu hỏi là vì sao hệ thống không bắt được.'},
 steps:[
 {t:'Sự cố', h:'Giá hiển thị sai 47 phút', b:'Một bản cập nhật dữ liệu (migration) đổi đơn vị giá từ đồng sang nghìn đồng. Trang sản phẩm hiển thị giá thấp 1.000 lần.', k:'Câu hỏi đầu tiên không phải "ai làm", mà là "chuyện gì đã xảy ra".', v:'inc', s:'inc=bug', g:'inc=P1', m:'47 phút|?|0|?', tag:'PROBLEM'},
 {t:'5 Whys', h:'Hỏi tại sao tới tầng hệ thống', b:'Vì bản cập nhật dữ liệu chạy trước code mới. Vì không có bước kiểm tra thứ tự deploy. Vì lúc test, bản cập nhật chạy trên database rỗng. Vì đội không có dữ liệu mẫu giống thật.', k:'Dừng ở "dev quên" là dừng quá sớm.', f:'inc>why*,why>sys', s:'sys=hi', v:'inc,why,sys', m:'47 phút|3 nguyên nhân|0|?', tag:'SOLUTION'},
 {t:'Hành động', h:'Action item có owner', b:'Test bản cập nhật dữ liệu trên bản sao dữ liệu thật đã che thông tin cá nhân. Thêm kiểm tra giá bất thường (giá < 1.000đ thì báo động). Tự động kiểm tra thứ tự deploy.', k:'Mỗi action item phải có owner, hạn và cách kiểm chứng đã xong.', w:'+3 action item|+1 kiểm tra giá bất thường', f:'why>act,act>kb*', s:'act=ok', m:'47 phút|3 nguyên nhân|3|?', tag:'SOLUTION'},
 {t:'Recap', h:'Học từ sự cố', b:'AI tóm tắt timeline từ Slack và log, QA viết phân tích. Knowledge base giúp đội khác tránh lỗi tương tự.', k:'Một sự cố không được học là một sự cố sẽ lặp lại.', s:'inc=ok,why=ok,sys=ok,act=ok,kb=ok', m:'47 phút|3 nguyên nhân|3|0', tag:'RECAP'}
 ]}
]});

C.mods.push({id:'m8', name:'Senior Mindset', color:'#8d9a3c', lessons:[
{id:'metrics', t:'Quality Metrics', d:'Đo đúng thứ thì cải thiện đúng thứ. Số test case và số bug không phải là chỉ số chất lượng.', min:11, lvl:'Advanced',
 role:'Theo dõi escape rate và tỷ lệ bug mở lại;Kể chuyện bằng dữ liệu cho leadership|Engineering lead theo dõi các chỉ số DORA',
 m:['ESCAPE RATE','BUG MỞ LẠI','RELEASE GÂY LỖI','THỜI GIAN KHẮC PHỤC'], mv:'18%|25%|22%|6 giờ',
 n:'vm:Vanity metrics:bug:r:0:2;esc:Escape rate:chart:o:4:4;dora:DORA:chart:b:8:2;dash:Quality dashboard:app:g:8:6;lead:Leadership:users:y:11:4',
 z:'', e:'esc>dash,dora>dash,dash>lead',
 learn:['Tránh chỉ số cho đẹp (vanity metric)','Escape rate theo mức độ và khu vực','Tỷ lệ bug bị mở lại','Hiểu DORA để nói chuyện với leadership','Kể chuyện bằng dữ liệu'],
 q:{q:'Chỉ số nào là vanity metric?',o:['Tỷ lệ release gây lỗi','Số test case đã viết','Thời gian khắc phục sự cố','Escape rate P1'],a:1,x:'Số test case tăng không nói gì về khả năng bảo vệ sản phẩm.'},
 steps:[
 {t:'Vanity', h:'"Tháng này viết 1.200 test case"', b:'Báo cáo QA đếm test case và số bug tìm được. Leadership không biết sản phẩm có tốt hơn không.', k:'Chỉ số không dẫn tới quyết định nào là trang trí.', v:'vm,lead', f:'vm>lead!', s:'vm=bug', m:'18%|25%|22%|6 giờ', tag:'PROBLEM'},
 {t:'Escape', h:'Escape rate và bug mở lại', b:'Escape rate: số bug P1/P2 tìm thấy ở production chia cho tổng bug P1/P2. Chia theo khu vực sản phẩm để biết nên đầu tư test ở đâu.\nThêm tỷ lệ bug mở lại: bug đã báo "đã sửa" nhưng vẫn lỗi khi QA kiểm tra lại.', k:'Một con số chung che đi khu vực đang có vấn đề.', f:'esc>dash*', s:'esc=hi', m:'9%|12%|22%|6 giờ', tag:'SOLUTION'},
 {t:'DORA', h:'Ngôn ngữ của leadership', b:'Leadership thường theo dõi 4 chỉ số DORA: bao lâu deploy một lần, từ code xong tới production mất bao lâu, bao nhiêu % release gây lỗi, khắc phục sự cố mất bao lâu.\nQA không sở hữu các số này, nhưng tác động trực tiếp lên hai số sau.', k:'Chất lượng tốt làm đội nhanh hơn, không chậm hơn. Nối chỉ số QA với DORA để leadership thấy điều đó.', f:'dora>dash*', s:'dora=hi', m:'9%|12%|12%|1 giờ', tag:'SOLUTION'},
 {t:'Recap', h:'Kể chuyện bằng dữ liệu', b:'Mỗi quý: 3 số, 1 xu hướng, 1 đề xuất. "Release gây lỗi giảm từ 22% xuống 8% sau khi có bộ test API. Đề xuất mở rộng cho 4 service còn lại."', k:'Senior QA dùng chỉ số để xin nguồn lực và thay đổi quy trình.', f:'esc>dash*,dora>dash*,dash>lead~', s:'dash=ok,lead=ok,vm=down', m:'4%|6%|8%|40 phút', tag:'RECAP'}
 ]},
{id:'influence', t:'Ảnh hưởng & Mentoring', d:'Senior là người làm cả đội giỏi lên. Ảnh hưởng không cần chức danh, và mentoring nhân rộng tác động của bạn.', min:10, lvl:'Advanced',
 role:'Kèm junior bằng câu hỏi;Viết đề xuất thay đổi có dữ liệu;Trao quyền sở hữu cho người khác',
 m:['NGƯỜI ĐƯỢC KÈM','ĐỘI ÁP DỤNG','QUYẾT ĐỊNH CÓ QA','TÁC ĐỘNG'], mv:'0|1|20%|1x',
 n:'you:Senior QA:test:g:4:4;j1:Junior A:users:y:0:1;j2:Junior B:users:y:0:7;dev:Dev team:app:b:8:1;pm:Product:doc:o:8:7',
 z:'', e:'you>j1,you>j2,you>dev,you>pm',
 learn:['Mentoring theo câu hỏi, không theo đáp án','Viết đề xuất thay đổi (RFC)','Đưa QA vào bàn quyết định','Uỷ quyền và nhân rộng','Nói "không" bằng dữ liệu'],
 q:{q:'Junior hỏi cách test một tính năng. Cách mentoring tốt?',o:['Đưa họ test plan có sẵn','Hỏi: rủi ro lớn nhất ở đây là gì, và làm sao biết?','Tự test giùm','Bảo họ hỏi AI'],a:1,x:'Câu hỏi đúng dạy cách nghĩ; đáp án chỉ giải quyết một lần.'},
 steps:[
 {t:'Một mình', h:'Người hùng cô đơn', b:'Bạn là người duy nhất hiểu bộ test và quy trình release. Mọi câu hỏi đổ về bạn, bạn thành nút cổ chai.', k:'Nếu bạn nghỉ một tuần và mọi thứ dừng lại, bạn chưa phải senior.', v:'you', s:'you=warn', g:'you=quá tải', m:'0|1|20%|1x', tag:'PROBLEM'},
 {t:'Kèm', h:'Kèm cặp bằng câu hỏi', b:'Pair testing mỗi tuần với junior. Bạn hỏi, họ trả lời. Sau 2 tháng, họ tự viết test strategy cho tính năng nhỏ.', k:'Dạy cách nghĩ, không dạy đáp án.', f:'you>j1~,you>j2~', s:'j1=hi,j2=hi', m:'2|1|20%|2x', tag:'SOLUTION'},
 {t:'Đề xuất', h:'Viết đề xuất (RFC)', b:'Đề xuất đưa bộ test API vào quy trình release bằng một văn bản 2 trang: vấn đề, dữ liệu, phương án, chi phí, thử nghiệm 1 sprint. Dev lead đồng ý thử.', k:'Ảnh hưởng đến từ việc giúp người khác ra quyết định dễ hơn.', f:'you>dev*,you>pm*', s:'dev=ok,pm=hi', m:'2|3|60%|3x', tag:'SOLUTION'},
 {t:'Recap', h:'Nhân rộng', b:'Junior trở thành người phụ trách bộ test API. Bạn dành thời gian cho chiến lược test AI của toàn công ty.', k:'Tác động của senior đo bằng những gì đội làm được khi bạn không có mặt.', f:'you>j1~,you>j2~,you>dev~,you>pm~', s:'you=ok,j1=ok,j2=ok,dev=ok,pm=ok', m:'2|4|80%|5x', tag:'RECAP'}
 ]}
]});

C.mods.push({id:'m9', name:'Capstone', color:'#5b6577', lessons:[
{id:'capstone', t:'Chiến lược QA cho sản phẩm AI', d:'Ghép mọi thứ: một trợ lý mua sắm có LLM, từ requirement tới production. Đây là bài kiểm tra cuối khoá.', min:20, lvl:'Advanced',
 role:'Ghép rủi ro, test, eval và release vào một trang;Trình bày cho leadership|Mỗi đội nhận phần bảo vệ của mình',
 m:['RỦI RO ĐÃ PHỦ','CỔNG','EVAL SCORE','ESCAPE RATE'], mv:'0%|0|—|—',
 n:'req:Requirement:doc:y:0:1;ai:QA agents:bot:p:3:4;ci:Cổng tự động:gate:o:6:1;eval:Eval + Red team:lock:r:6:7;can:Release 1%:flag:t:9:4;prod:Production:cloud:b:12:4;obs:Dashboard:chart:g:12:8',
 z:'', e:'req>ai,ai>ci,ai>eval,ci>can,eval>can,can>prod,prod>obs',
 learn:['Ghép rủi ro, shift-left và pyramid','Dùng AI agent đúng chỗ','Eval và red team cho tính năng LLM','Release từng bước và theo dõi production','Trình bày chiến lược cho leadership'],
 q:{q:'Trong sản phẩm AI, điều gì chặn release?',o:['Có ít test case','Tỷ lệ bịa vượt ngưỡng hoặc attack set bị vượt qua > 2%','Thiếu tài liệu','Chưa chạy đủ 100% test case'],a:1,x:'Cổng chặn gắn với rủi ro chính của sản phẩm AI: sai sự thật và bị tấn công.'},
 steps:[
 {t:'Rủi ro', h:'Năm rủi ro của trợ lý mua sắm', b:'Gợi ý sai giá, bịa thông tin sản phẩm, rò rỉ dữ liệu, bị prompt injection qua review sản phẩm, chậm khi cao điểm.', k:'Mọi quyết định phía sau đều quay về danh sách này.', v:'req', s:'req=hi', g:'req=5 rủi ro', m:'20%|0|—|—', tag:'CONTEXT'},
 {t:'Shift-left', h:'Three amigos + AI review', b:'AC cho từng rủi ro. AI liệt kê edge case, QA chọn lọc. Eval set đầu tiên được viết trước khi có code.', k:'Viết eval trước khi có code, giống như viết test case trước khi dev làm.', v:'req,ai', f:'req>ai*', s:'ai=ai', m:'45%|0|—|—', tag:'SOLUTION'},
 {t:'Agents', h:'Agent viết và chạy test', b:'Agent viết test API và giao diện theo cách của đội. Luật cấm agent sửa kết quả mong đợi. QA duyệt plan và kết quả mong đợi.', k:'Agent tăng tốc, người giữ phán quyết.', v:'req,ai,ci', f:'ai>ci~', s:'ai=ai,ci=ok', m:'60%|2|—|—', tag:'AI'},
 {t:'Eval', h:'Eval và red team', b:'300 eval case, 150 attack case, mỗi case chạy 5 lần. Ngưỡng: tỷ lệ bịa < 2%, attack vượt qua < 2%.', k:'Đây là cổng quan trọng nhất của sản phẩm AI.', v:'req,ai,ci,eval', f:'ai>eval*,eval>eval', s:'eval=ok', g:'eval=bịa 1.4%', m:'85%|4|87|—', tag:'SOLUTION'},
 {t:'Release', h:'Release từng bước', b:'Bật flag cho 1% người dùng, so sánh tỷ lệ mua hàng và phản hồi tiêu cực với nhóm còn lại. QA đã đề xuất trước các chỉ số này. Flag tự tắt nếu xấu đi.', k:'Production là môi trường test cuối cùng, nhưng phải được rào chắn.', v:'req,ai,ci,eval,can,prod', f:'ci>can~,eval>can~,can>prod', s:'can=ok', g:'can=1% → 10%', m:'95%|5|87|—', tag:'SOLUTION'},
 {t:'Recap', h:'Bạn đã là Senior QA', b:'Từ requirement tới production, mỗi rủi ro có một lớp bảo vệ, một chỉ số và một owner. Trình bày nó trong một trang cho leadership.', k:'Senior QA trong thời đại AI: thiết kế cách đảm bảo chất lượng, để người và AI cùng vận hành.', f:'req>ai*,ai>ci~,ai>eval~,ci>can~,eval>can~,can>prod~,prod>obs*', s:'req=ok,ai=ok,ci=ok,eval=ok,can=ok,prod=ok,obs=ok', m:'100%|5|87|3%', tag:'RECAP'}
 ]}
]});

C.roadmap = [
 {lv:'Junior QA', yr:'0–2 năm', c:'#f3d9a8', h:70, s:['Viết và chạy test case theo hướng dẫn','Báo bug rõ ràng, tái hiện được','Biết EP, BVA, decision table','Dùng AI để nháp test case, có người review']},
 {lv:'Mid-level QA', yr:'2–4 năm', c:'#cfe3b0', h:110, s:['Test API bằng Postman','Risk-based testing cho tính năng','Chọn regression theo thay đổi','Đọc log, dashboard khi điều tra bug','Viết context pack cho AI, đo tỷ lệ giữ lại']},
 {lv:'Senior QA', yr:'4–7 năm', c:'#c9c0ef', h:150, s:['Viết test strategy cho sản phẩm','Định nghĩa điều kiện cho cổng release','Eval + red team cho tính năng LLM','Đặt luật và tiêu chí duyệt cho AI agent','Mentoring và viết đề xuất']},
 {lv:'Staff / Lead QA', yr:'7+ năm', c:'#b5d7d4', h:190, s:['Chiến lược chất lượng toàn công ty','Quality metrics cho leadership','Quy trình test dùng chung, có AI hỗ trợ','Định hình văn hoá chất lượng']}
];

C.cheats = [
 {t:'Thuật ngữ', i:['Unit test: test nhỏ do dev viết cho từng đoạn code','E2E: test đi hết hành trình người dùng trên giao diện','Flaky: test lúc pass lúc fail dù app không đổi','API status: 2xx thành công, 4xx lỗi phía gửi, 5xx lỗi server','Escape rate: % bug lọt ra production','MTTD / MTTR: thời gian phát hiện / khắc phục sự cố','SLO: mục tiêu đo được, ví dụ 95% request < 0.8 giây','Trace: nhật ký hành trình của một request','Feature flag: công tắc bật/tắt tính năng không cần deploy','Eval set: bộ câu hỏi chuẩn để chấm tính năng AI','Drift: chất lượng AI trôi dần theo thời gian','Guardrail: luật cứng chặn AI làm việc nguy hiểm','PII: thông tin cá nhân (tên, SĐT, email)']},
 {t:'Test design', i:['EP: một đại diện mỗi lớp','BVA: min−1, min, max, max+1','Decision table cho tổ hợp điều kiện','State transition: test mọi lần chuyển trạng thái','Pairwise khi quá nhiều tham số']},
 {t:'Risk matrix', i:['Rủi ro = likelihood × impact (1–5)','Likelihood: chỗ mới sửa, phức tạp, nhiều bug cũ','Impact: tiền, dữ liệu, pháp lý, người dùng','≥ 15: test sâu + exploratory','≤ 5: smoke, ghi nhận rủi ro chấp nhận']},
 {t:'API test cơ bản', i:['Status code đúng (200, 400, 403, 404)','Đủ field, đúng kiểu, không rỗng','Thiếu field / sai kiểu: phải trả 4xx, không phải 500','Không có quyền: 403, không lộ dữ liệu','Lưu thành collection, chạy lại mỗi release']},
 {t:'Chọn regression', i:['Hỏi dev: sửa ở đâu, logic còn dùng ở đâu?','Chú ý ảnh hưởng gián tiếp: email, báo cáo, mobile','Smoke mọi release, targeted theo khu vực','Thêm case ở chỗ từng lọt bug','Full regression định kỳ làm lưới an toàn']},
 {t:'Flaky checklist', i:['Xem video, screenshot của lần fail','Ghi nguyên nhân: chờ sai, dữ liệu chung, ngày giờ, dịch vụ ngoài','Quarantine có người sửa + hạn 5 ngày','Sau khi sửa: chạy lại 50 lần','Flaky rate > 1%: dừng để sửa']},
 {t:'Prompt cho QA', i:['Vai trò + mục tiêu + ràng buộc','Context: rule, glossary, ví dụ tốt','Yêu cầu output có cấu trúc (bảng)','Bắt truy vết: case → AC','Hỏi "còn thiếu gì?" ở lượt thứ hai']},
 {t:'Luật cho QA agent', i:['Chỉ chạy trên staging, dữ liệu giả','Không sửa kết quả mong đợi khi chưa duyệt','Duyệt plan trước, duyệt kết quả mong đợi sau','Mọi test có người chịu trách nhiệm','Đo bằng bug thật tìm được']},
 {t:'LLM eval', i:['Eval set từ dữ liệu thật, chia nhóm','Rubric theo tiêu chí, có ví dụ','Đối chiếu AI chấm với người (≥ 85% đồng ý)','Chạy 5 lần, pass ≥ 4/5','Báo cáo theo nhóm, không chỉ trung bình']},
 {t:'AI safety tests', i:['Tấn công trực tiếp + gián tiếp (qua dữ liệu)','Đóng vai, lệnh mã hoá, trộn ngôn ngữ','Thử lộ thông tin cá nhân và hướng dẫn hệ thống','Kiểm tra hành động nhạy cảm cần người xác nhận','Attack vượt qua > 2%: chặn release']},
 {t:'Metrics', i:['Escape rate theo P1/P2 và khu vực','Tỷ lệ bug mở lại','Flaky rate, thời gian chờ test','Eval score theo thời gian','DORA để nói chuyện với leadership']}
];
