"use strict";

// Supplemental UK IPA and Vietnamese glosses for the words used in the included decks.
const pronunciationLexicon = new Map(`
about|əˈbaʊt|khoảng, xấp xỉ
absolute|ˈæbsəluːt|tuyệt đối, hoàn toàn
absolutely|ˈæbsəluːtli|hoàn toàn, tuyệt đối
academia|ˌækəˈdiːmiə|giới học thuật
academic|ˌækəˈdemɪk|thuộc học thuật, giảng viên hoặc nhà nghiên cứu
academically|ˌækəˈdemɪkli|về mặt học thuật
accessibility|əkˌsesəˈbɪləti|khả năng tiếp cận
accessible|əkˈsesəbəl|dễ tiếp cận, có thể truy cập
accommodate|əˈkɒmədeɪt|cung cấp chỗ ở, đáp ứng nhu cầu
accomplishment|əˈkʌmplɪʃmənt|thành tựu, việc đã hoàn thành
accord|əˈkɔːd|sự đồng thuận, hiệp định
accountant|əˈkaʊntənt|kế toán viên
accounting|əˈkaʊntɪŋ|công việc kế toán
achievable|əˈtʃiːvəbəl|có thể đạt được
achieve|əˈtʃiːv|đạt được
acknowledge|əkˈnɒlɪdʒ|thừa nhận, công nhận
action|ˈækʃən|hành động, việc làm
active|ˈæktɪv|năng động, đang hoạt động
add|æd|thêm, cộng
additional|əˈdɪʃənəl|bổ sung, thêm
additionally|əˈdɪʃənəli|ngoài ra
admirable|ˈædmərəbəl|đáng khâm phục
admiration|ˌædməˈreɪʃən|sự ngưỡng mộ
admirer|ədˈmaɪərə|người ngưỡng mộ
admission|ədˈmɪʃən|sự thừa nhận, việc cho vào
advance|ədˈvɑːns|tiến lên, sự tiến bộ
advancement|ədˈvɑːnsmənt|sự tiến bộ, sự thăng tiến
advantage|ədˈvɑːntɪdʒ|lợi thế, ưu điểm
advert|ˈædvɜːt|mẩu quảng cáo
advertise|ˈædvətaɪz|quảng cáo
advertisement|ədˈvɜːtɪsmənt|mẩu quảng cáo
advertising|ˈædvətaɪzɪŋ|hoạt động quảng cáo
advice|ədˈvaɪs|lời khuyên
advisable|ədˈvaɪzəbəl|nên làm, đáng cân nhắc
adviser|ədˈvaɪzə|cố vấn
affix|əˈfɪks|gắn, dán vào
affordability|əˌfɔːdəˈbɪləti|khả năng chi trả
affordable|əˈfɔːdəbəl|có giá phải chăng, vừa túi tiền
ageing|ˈeɪdʒɪŋ|sự lão hóa, đang già đi
agency|ˈeɪdʒənsi|cơ quan, đại lý
agree|əˈɡriː|đồng ý, nhất trí
ahead of schedule|əˈhed əv ˈʃedjuːl|sớm hơn dự kiến, trước lịch
aid|eɪd|sự trợ giúp, trợ giúp
aimless|ˈeɪmləs|không có mục tiêu
air pocket|ˈeə ˌpɒkɪt|túi khí, bọt khí bị giữ lại
alcohol-containing|ˈælkəhɒl kənˌteɪnɪŋ|có chứa cồn
alcoholism|ˈælkəhɒlɪzəm|chứng nghiện rượu
alert|əˈlɜːt|cảnh báo, tín hiệu báo động
alternatively|ɔːlˈtɜːnətɪvli|theo một cách khác, hoặc có thể
amaze|əˈmeɪz|làm kinh ngạc
amazement|əˈmeɪzmənt|sự kinh ngạc
amazing|əˈmeɪzɪŋ|đáng kinh ngạc
ambience|ˈæmbiəns|bầu không khí, cảm giác của một nơi
ambitiously|æmˈbɪʃəsli|một cách đầy tham vọng
analyses|əˈnæləsiːz|các bản hoặc các phép phân tích (số nhiều của analysis)
analyst|ˈænəlɪst|chuyên viên phân tích
analytical|ˌænəˈlɪtɪkəl|thuộc phân tích, có tính phân tích
announcer|əˈnaʊnsə|người xướng ngôn, phát thanh viên
annoyance|əˈnɔɪəns|sự bực mình, điều gây bực mình
apart from|əˈpɑːt frəm|ngoài, ngoại trừ
apologetic|əˌpɒləˈdʒetɪk|tỏ ý xin lỗi
apologetically|əˌpɒləˈdʒetɪkli|với vẻ hoặc giọng xin lỗi
apologise|əˈpɒlədʒaɪz|xin lỗi
apology|əˈpɒlədʒi|lời xin lỗi
appeal to|əˈpiːl tuː|hấp dẫn, thu hút đối với ai
applicant|ˈæplɪkənt|người nộp đơn, ứng viên
application form|ˌæplɪˈkeɪʃən fɔːm|mẫu đơn, mẫu đơn đăng ký
apply|əˈplaɪ|nộp đơn, áp dụng
appoint|əˈpɔɪnt|bổ nhiệm, ấn định
appreciation|əˌpriːʃiˈeɪʃən|sự trân trọng, sự đánh giá cao
appreciative|əˈpriːʃiətɪv|biết trân trọng, tỏ lòng biết ơn
apprehend|ˌæprɪˈhend|bắt giữ, tóm được
approximation|əˌprɒksɪˈmeɪʃən|sự xấp xỉ, giá trị gần đúng
around|əˈraʊnd|khoảng, xấp xỉ
arrange|əˈreɪndʒ|sắp xếp, thu xếp
arrangement|əˈreɪndʒmənt|sự sắp xếp, thỏa thuận
arrive|əˈraɪv|đến nơi
aspiration|ˌæspəˈreɪʃən|khát vọng, hoài bão
assign|əˈsaɪn|giao nhiệm vụ, phân công
assistance|əˈsɪstəns|sự hỗ trợ
assistant|əˈsɪstənt|trợ lý, người hỗ trợ
astonish|əˈstɒnɪʃ|làm kinh ngạc
astonished|əˈstɒnɪʃt|rất ngạc nhiên, kinh ngạc
astound|əˈstaʊnd|làm hết sức kinh ngạc
astounded|əˈstaʊndɪd|vô cùng kinh ngạc
atmospheric|ˌætməsˈferɪk|thuộc khí quyển, tạo bầu không khí rõ nét
attachment|əˈtætʃmənt|tệp đính kèm, sự gắn bó
attitudinal|ˌætɪˈtjuːdɪnəl|liên quan đến thái độ
attractive|əˈtræktɪv|hấp dẫn, thu hút
attractively|əˈtræktɪvli|một cách hấp dẫn
attractiveness|əˈtræktɪvnəs|sức hấp dẫn
authorise|ˈɔːθəraɪz|cho phép chính thức, ủy quyền
authoritative|ɔːˈθɒrɪtətɪv|có uy tín, có thẩm quyền
awareness|əˈweənəs|sự nhận thức, sự hiểu biết
away from each other|əˈweɪ frəm iːtʃ ˈʌðə|cách xa nhau
back|bæk|lùi lại, về phía sau
backward|ˈbækwəd|về phía sau, theo chiều ngược
baker|ˈbeɪkə|thợ làm bánh
bakery|ˈbeɪkəri|tiệm bánh, lò bánh
baseball cap|ˈbeɪsbɔːl kæp|mũ lưỡi trai kiểu bóng chày
battery-powered|ˈbætəri ˌpaʊəd|chạy bằng pin
battleground|ˈbætəlɡraʊnd|chiến trường
be able to pay for|biː ˈeɪbəl tə ˈpeɪ fə|có đủ khả năng trả tiền cho
be grateful for|biː ˈɡreɪtfəl fə|biết ơn, trân trọng vì điều gì
beautiful|ˈbjuːtɪfəl|đẹp, xinh đẹp
beautifully|ˈbjuːtɪfəli|một cách đẹp đẽ
beekeeper|ˈbiːˌkiːpə|người nuôi ong
believable|bɪˈliːvəbəl|đáng tin, có thể tin được
believe|bɪˈliːv|tin, tin tưởng
beneficial|ˌbenɪˈfɪʃəl|có lợi, hữu ích
bent|bent|đã gập, đã uốn cong
best|best|tốt nhất, giỏi nhất
bit|bɪt|đã cắn (quá khứ của bite)
bitten|ˈbɪtən|đã cắn, bị cắn (quá khứ phân từ của bite)
blockage|ˈblɒkɪdʒ|chỗ tắc, vật gây tắc
board member|ˈbɔːd ˌmembə|thành viên hội đồng
bold|bəʊld|táo bạo, gan dạ
bombing|ˈbɒmɪŋ|vụ đánh bom
bothersome|ˈbɒðəsəm|gây phiền, gây khó chịu
boundary|ˈbaʊndəri|ranh giới, đường phân cách
bravely|ˈbreɪvli|một cách dũng cảm
braver|ˈbreɪvə|dũng cảm hơn
bravery|ˈbreɪvəri|lòng dũng cảm
bravest|ˈbreɪvɪst|dũng cảm nhất
breathless|ˈbreθləs|hụt hơi, thở không ra hơi
bridal|ˈbraɪdəl|thuộc về cô dâu hoặc lễ cưới
bridesmaid|ˈbraɪdzmeɪd|phù dâu
bubbly|ˈbʌbli|có nhiều bọt, vui vẻ hoạt bát
build on|ˈbɪld ɒn|xây dựng dựa trên, phát triển từ
burial|ˈberiəl|sự chôn cất
by the artist|baɪ ði ˈɑːtɪst|do người họa sĩ thực hiện
calmer|ˈkɑːmə|bình tĩnh hơn
calmest|ˈkɑːmɪst|bình tĩnh nhất
calmly|ˈkɑːmli|một cách bình tĩnh
calmness|ˈkɑːmnəs|sự bình tĩnh
campaigner|kæmˈpeɪnə|người tham gia vận động
candidacy|ˈkændɪdəsi|việc ứng cử, tư cách ứng cử
captaincy|ˈkæptɪnsi|vai trò đội trưởng hoặc thuyền trưởng
care|keə|sự quan tâm, chăm sóc
careful|ˈkeəfəl|cẩn thận
carelessly|ˈkeələsli|một cách bất cẩn
carelessness|ˈkeələsnəs|sự bất cẩn
categorisation|ˌkætəɡəraɪˈzeɪʃən|sự phân loại
categorise|ˈkætəɡəraɪz|phân loại
ceiling fan|ˈsiːlɪŋ fæn|quạt trần
celebrate|ˈselɪbreɪt|ăn mừng, kỷ niệm
celebratory|ˈselɪbrətəri|mang tính ăn mừng, mang tính kỷ niệm
cell|sel|pin đơn, tế bào pin
centralise|ˈsentrəlaɪz|tập trung về một nơi hoặc một đầu mối
centrally|ˈsentrəli|ở vị trí trung tâm
ceremonial|ˌserɪˈməʊniəl|thuộc nghi lễ, mang tính nghi thức
child|tʃaɪld|trẻ em, đứa trẻ
children|ˈtʃɪldrən|trẻ em (số nhiều của child)
chunk|tʃʌŋk|khối, mẩu lớn
class|klɑːs|lớp, loại, nhóm
coming|ˈkʌmɪŋ|sự đến, việc sắp tới
committee|kəˈmɪti|ủy ban, ban phụ trách
completely|kəmˈpliːtli|hoàn toàn
composed|kəmˈpəʊzd|điềm tĩnh, tự chủ
confess|kənˈfes|thú nhận
conscious|ˈkɒnʃəs|có ý thức, nhận thức được
contender|kənˈtendə|người cạnh tranh, ứng viên có khả năng thắng
conviction|kənˈvɪkʃən|niềm tin vững chắc
counsel|ˈkaʊnsəl|khuyên, tư vấn
courageous|kəˈreɪdʒəs|can đảm, dũng cảm
curve|kɜːv|đường cong, đoạn cong
deal|diːl|thỏa thuận, giao dịch
declare|dɪˈkleə|tuyên bố chính thức
deed|diːd|hành động, việc làm
definitely|ˈdefɪnətli|chắc chắn, dứt khoát
determined|dɪˈtɜːmɪnd|quyết tâm, kiên quyết
disagree|ˌdɪsəˈɡriː|không đồng ý, bất đồng
disagreement|ˌdɪsəˈɡriːmənt|sự bất đồng
disbelief|ˌdɪsbɪˈliːf|sự không tin
disturb|dɪˈstɜːb|làm phiền, quấy rầy
division|dɪˈvɪʒən|đơn vị, bộ phận
doorbell|ˈdɔːbel|chuông cửa
draw|drɔː|kéo, thu hút, điều thu hút
drive|draɪv|đợt vận động, chiến dịch
driven|ˈdrɪvən|có động lực mạnh, quyết tâm cao
educational|ˌedʒuˈkeɪʃənəl|thuộc giáo dục, có tính giáo dục
elderly|ˈeldəli|cao tuổi, lớn tuổi
elementary|ˌelɪˈmentəri|sơ đẳng, cơ bản
entry|ˈentri|sự đi vào, quyền vào
equilibrium|ˌiːkwɪˈlɪbriəm|trạng thái cân bằng
ethanol|ˈeθənɒl|etanol, cồn etylic
examination|ɪɡˌzæmɪˈneɪʃən|sự kiểm tra, việc xem xét kỹ
examine|ɪɡˈzæmɪn|kiểm tra, xem xét kỹ
explosive device|ɪkˈspləʊsɪv dɪˈvaɪs|thiết bị gây nổ
extra|ˈekstrə|phần thêm, bổ sung
faith|feɪθ|niềm tin, lòng tin
far apart|ˌfɑːr əˈpɑːt|cách xa nhau
fasten|ˈfɑːsən|gắn, buộc chặt
festivity|feˈstɪvəti|hoạt động lễ hội, dịp ăn mừng
fight|faɪt|cuộc chiến, cuộc đấu tranh
flex|fleks|gập, uốn
forbid|fəˈbɪd|cấm, không cho phép
formal event|ˈfɔːməl ɪˈvent|sự kiện trang trọng
formal request|ˈfɔːməl rɪˈkwest|yêu cầu chính thức
foundation|faʊnˈdeɪʃən|nền tảng, cơ sở
frontier|ˈfrʌntɪə|biên giới, ranh giới
fundamental|ˌfʌndəˈmentəl|cơ bản, nền tảng
go ahead|ˌɡəʊ əˈhed|tiếp tục, cứ làm đi
goal|ɡəʊl|mục tiêu, đích đến
good|ɡʊd|tốt
governing body|ˈɡʌvənɪŋ ˌbɒdi|cơ quan quản lý, hội đồng quản trị
grant|ɡrɑːnt|trao, cấp chính thức
grounds|ɡraʊndz|căn cứ, lý do
group|ɡruːp|nhóm
headquarters|ˌhedˈkwɔːtəz|trụ sở chính
help|help|giúp đỡ, hỗ trợ
high-level|ˌhaɪ ˈlevəl|cấp cao, trình độ cao
highlight|ˈhaɪlaɪt|điểm nổi bật
honeybee|ˈhʌnibiː|ong mật
housing|ˈhaʊzɪŋ|nhà ở, chỗ ở
imbalance|ɪmˈbæləns|sự mất cân bằng
improved|ɪmˈpruːvd|được cải thiện, tốt hơn
in advance|ɪn ədˈvɑːns|trước, từ trước
in front|ɪn ˈfrʌnt|ở phía trước
in reverse|ɪn rɪˈvɜːs|theo chiều hoặc thứ tự ngược
inattentive|ˌɪnəˈtentɪv|thiếu chú ý, lơ đãng
informed|ɪnˈfɔːmd|được thông tin, có hiểu biết
inhale and exhale|ɪnˈheɪl ən eksˈheɪl|hít vào và thở ra
intermediary|ˌɪntəˈmiːdiəri|người hoặc tổ chức trung gian
irritate|ˈɪrɪteɪt|làm khó chịu, chọc tức
irritated|ˈɪrɪteɪtɪd|bực bội, khó chịu
irritating|ˈɪrɪteɪtɪŋ|gây khó chịu, gây bực mình
jurisdiction|ˌdʒʊərɪsˈdɪkʃən|thẩm quyền pháp lý
key|kiː|then chốt, quan trọng
label|ˈleɪbəl|nhãn, nhãn hiệu
leaf|liːf|chiếc lá
leaves|liːvz|những chiếc lá
let in|ˌlet ˈɪn|cho vào
limb|lɪm|cành lớn của cây
lodging|ˈlɒdʒɪŋ|chỗ ở tạm
look up to|ˌlʊk ˈʌp tuː|kính trọng, ngưỡng mộ
loveliness|ˈlʌvlinəs|vẻ đẹp đáng yêu
make public|ˌmeɪk ˈpʌblɪk|công khai, công bố
make|meɪk|hãng, nhãn hiệu sản phẩm
mean|miːn|giá trị trung bình
middle|ˈmɪdəl|ở giữa, phần giữa
midpoint|ˈmɪdpɔɪnt|điểm chính giữa
mindset|ˈmaɪndset|lối tư duy, tâm thế
mood|muːd|tâm trạng, bầu không khí
more effectively|mɔːr ɪˈfektɪvli|một cách hiệu quả hơn
mouthful|ˈmaʊθfʊl|một miếng đầy miệng
negligent|ˈneɡlɪdʒənt|cẩu thả, chểnh mảng
nip|nɪp|cắn nhẹ, cắn nhanh
non-alcoholic|ˌnɒn ælkəˈhɒlɪk|không cồn
notice|ˈnəʊtɪs|thông báo
objective|əbˈdʒektɪv|mục tiêu
obstruct|əbˈstrʌkt|chặn, cản trở
off-campus|ˌɒf ˈkæmpəs|ở ngoài khuôn viên trường
on-campus|ˌɒn ˈkæmpəs|ở trong khuôn viên trường
option|ˈɒpʃən|lựa chọn, phương án
organised effort|ˈɔːɡənaɪzd ˈefət|nỗ lực có tổ chức
other|ˈʌðə|khác
outlook|ˈaʊtlʊk|quan điểm, cách nhìn
oven-cook|ˈʌvən kʊk|nấu hoặc nướng trong lò
photo book|ˈfəʊtəʊ bʊk|sách ảnh, album ảnh
photo collection|ˈfəʊtəʊ kəˌlekʃən|bộ sưu tập ảnh
piece of work|ˌpiːs əv ˈwɜːk|một phần việc, một bài được giao
place of interest|ˌpleɪs əv ˈɪntrəst|địa điểm đáng tham quan
play|pleɪ|chơi
power|ˈpaʊə|quyền lực, quyền hạn
prize|praɪz|giải thưởng
profile|ˈprəʊfaɪl|hồ sơ cá nhân, trang cá nhân
prohibition|ˌprəʊɪˈbɪʃən|lệnh cấm, sự cấm
public statement|ˌpʌblɪk ˈsteɪtmənt|lời tuyên bố công khai
put underground|ˌpʊt ˌʌndəˈɡraʊnd|đặt hoặc chôn dưới đất
reaching a place|ˌriːtʃɪŋ ə ˈpleɪs|việc đến một nơi
recommend|ˌrekəˈmend|khuyên, đề xuất
representative|ˌreprɪˈzentətɪv|người đại diện
respect|rɪˈspekt|tôn trọng, kính trọng
respiration|ˌrespəˈreɪʃən|sự hô hấp
rite|raɪt|nghi thức, nghi lễ
riverbank|ˈrɪvəbæŋk|bờ sông
riverside|ˈrɪvəsaɪd|khu vực ven sông
roughly|ˈrʌfli|khoảng, xấp xỉ
say sorry|ˌseɪ ˈsɒri|nói lời xin lỗi
scheduled meeting|ˌʃedjuːld ˈmiːtɪŋ|cuộc họp đã lên lịch
scholarly|ˈskɒləli|mang tính học thuật, uyên bác
separately|ˈsepərətli|một cách riêng rẽ
skipper|ˈskɪpə|thuyền trưởng (cách gọi thân mật)
sophisticated|səˈfɪstɪkeɪtɪd|tinh vi, phức tạp, có trình độ cao
stability|stəˈbɪləti|sự ổn định
stance|stæns|lập trường, thái độ
stop|stɒp|dừng lại
struggle|ˈstrʌɡəl|cuộc đấu tranh, sự cố gắng
study|ˈstʌdi|việc nghiên cứu, học, nghiên cứu
stun|stʌn|làm sững sờ, làm choáng
stunned|stʌnd|sững sờ, choáng váng
substitute|ˈsʌbstɪtjuːt|vật hoặc người thay thế
success|səkˈses|thành công
supplement|ˈsʌplɪmənt|phần bổ sung
support|səˈpɔːt|hỗ trợ, ủng hộ
take apart|ˌteɪk əˈpɑːt|tháo rời
take into custody|ˌteɪk ˌɪntə ˈkʌstədi|bắt và tạm giữ
target|ˈtɑːɡɪt|nhắm vào, hướng đến
task|tɑːsk|nhiệm vụ, công việc được giao
team leader|ˈtiːm ˌliːdə|người dẫn dắt đội, trưởng nhóm
totally|ˈtəʊtəli|hoàn toàn
tranquillity|træŋˈkwɪləti|sự yên tĩnh, sự thanh thản
trouble|ˈtrʌbəl|rắc rối, sự phiền phức
type|taɪp|loại, kiểu
unaware|ˌʌnəˈweə|không hay biết, không nhận thức được
university grounds|ˌjuːnɪˈvɜːsəti ɡraʊndz|khu đất và khuôn viên trường đại học
user account|ˈjuːzər əˌkaʊnt|tài khoản người dùng
value|ˈvæljuː|coi trọng, đánh giá cao
want|wɒnt|muốn
warning signal|ˈwɔːnɪŋ ˌsɪɡnəl|tín hiệu cảnh báo
watch|wɒtʃ|xem, quan sát
attach|əˈtætʃ|gắn, đính kèm
award|əˈwɔːd|giải thưởng, trao giải
bake|beɪk|nướng trong lò
bank|bæŋk|bờ sông
bell|bel|chuông
bend|bend|uốn, gập
branch|brɑːntʃ|cành cây, chi nhánh
breath|breθ|hơi thở
bothered|ˈbɒðəd|bực mình, bị làm phiền
basically|ˈbeɪsɪkli|về cơ bản
well|wel|tốt, giỏi (trạng từ)
`.trim().split("\n").map(row => {
  const [word, ipa, vi] = row.split("|");
  return [word, {ipa: "/" + ipa + "/", vi}];
}));

// Explicit spellings keep irregular verbs and uncountable nouns out of the regular rules.
// Each row holds the base, past, plural or third person, and -ing form.
const pronunciationForms = new Map(`
access|accessed|accesses|accessing
accommodate|accommodated|accommodates|accommodating
account|accounted|accounts|accounting
achieve|achieved|achieves|achieving
achievement||achievements|
act|acted|acts|acting
ad||ads|
add|added|adds|adding
addition||additions|
admire|admired|admires|admiring
admit|admitted|admits|admitting
advance|advanced|advances|advancing
advertise|advertised|advertises|advertising
advise|advised|advises|advising
afford|afforded|affords|affording
age|aged|ages|ageing
agent||agents|
agree|agreed|agrees|agreeing
agreement||agreements|
aim|aimed|aims|aiming
alarm|alarmed|alarms|alarming
album||albums|
alcoholic||alcoholics|
alternative||alternatives|
amaze|amazed|amazes|amazing
ambition||ambitions|
analyse|analysed|analyses|analysing
analysis||analyses|
announce|announced|announces|announcing
announcement||announcements|
annoy|annoyed|annoys|annoying
apologise|apologised|apologises|apologising
apologize|apologized|apologizes|apologizing
application||applications|
apply|applied|applies|applying
appoint|appointed|appoints|appointing
appointment||appointments|
appreciate|appreciated|appreciates|appreciating
arrest|arrested|arrests|arresting
arrive|arrived|arrives|arriving
arrival||arrivals|
assign|assigned|assigns|assigning
assignment||assignments|
assist|assisted|assists|assisting
astonish|astonished|astonishes|astonishing
astound|astounded|astounds|astounding
atmosphere||atmospheres|
attach|attached|attaches|attaching
attitude||attitudes|
attract|attracted|attracts|attracting
attraction||attractions|
authority||authorities|
average|averaged|averages|averaging
award|awarded|awards|awarding
bake|baked|bakes|baking
balance|balanced|balances|balancing
ban|banned|bans|banning
bank||banks|
base|based|bases|basing
basis||bases|
battery||batteries|
battle|battled|battles|battling
beauty||beauties|
bee||bees|
belief||beliefs|
bell||bells|
bend|bent|bends|bending
benefit|benefited|benefits|benefiting
bite|bit|bites|biting
block|blocked|blocks|blocking
board||boards|
bomb||bombs|bombing
border||borders|bordering
bother|bothered|bothers|bothering
branch|branched|branches|branching
brand|branded|brands|branding
breath||breaths|
breathe|breathed|breathes|breathing
bride||brides|
bubble|bubbled|bubbles|bubbling
bury|buried|buries|burying
calm|calmed|calms|calming
campaign||campaigns|
campus||campuses|
candidate||candidates|
cap||caps|
captain||captains|
category||categories|
ceiling||ceilings|
celebrate|celebrated|celebrates|celebrating
celebration||celebrations|
centre|centred|centres|centring
ceremony||ceremonies|
child||children|
disagree|disagreed|disagrees|disagreeing
irritate|irritated|irritates|irritating
leaf||leaves|
play|played|plays|playing
stop|stopped|stops|stopping
study|studied|studies|studying
stun|stunned|stuns|stunning
want|wanted|wants|wanting
watch|watched|watches|watching
`.trim().split("\n").map(row => {
  const [base, past, s, ing] = row.split("|");
  return [base, {past, s, ing}];
}));

const exceptionalPronunciations = new Map([
  ["analysis:analyses", {ipa:"/əˈnæləsiːz/", vi:"các bản hoặc phép phân tích", note:"Dạng số nhiều bất quy tắc. Phần /sɪs/ đổi thành /siːz/."}],
  ["basis:bases", {ipa:"/ˈbeɪsiːz/", vi:"các cơ sở, căn cứ", note:"Số nhiều của basis. Bases của base đọc /ˈbeɪsɪz/."}],
  ["leaf:leaves", {ipa:"/liːvz/", vi:"những chiếc lá", note:"Âm /f/ trong leaf đổi thành /v/ trước /z/."}],
  ["breathe:breathed", {ipa:"/briːðd/", vi:"đã thở, đã hít thở"}],
  ["bite:bitten", {ipa:"/ˈbɪtən/", vi:"bị cắn, đã cắn", note:"Quá khứ phân từ bất quy tắc. Âm /aɪ/ đổi thành /ɪ/."}],
  ["age:aged", {ipa:"/eɪdʒd/", vi:"đã già đi, ở độ tuổi nhất định"}]
]);

