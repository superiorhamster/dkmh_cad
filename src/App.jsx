import React, { useState } from "react";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";

// 1. Cấu hình Localizer
const localizer = momentLocalizer(moment);

// 2. Mapping giờ học
const PERIOD_TIMES = {
  1: { start: 7, min: 0, end: 7, minEnd: 50 },
  2: { start: 8, min: 0, end: 8, minEnd: 50 },
  3: { start: 9, min: 0, end: 9, minEnd: 50 },
  4: { start: 10, min: 0, end: 10, minEnd: 50 },
  5: { start: 11, min: 0, end: 11, minEnd: 50 },
  6: { start: 12, min: 0, end: 12, minEnd: 50 },
  7: { start: 13, min: 0, end: 13, minEnd: 50 },
  8: { start: 14, min: 0, end: 14, minEnd: 50 },
  9: { start: 15, min: 0, end: 15, minEnd: 50 },
  10: { start: 16, min: 0, end: 16, minEnd: 50 },
  11: { start: 17, min: 0, end: 17, minEnd: 50 },
  12: { start: 18, min: 0, end: 18, minEnd: 50 },
  13: { start: 19, min: 0, end: 19, minEnd: 50 },
  14: { start: 20, min: 0, end: 20, minEnd: 50 },
  15: { start: 21, min: 0, end: 21, minEnd: 50 },
  16: { start: 22, min: 0, end: 22, minEnd: 50 },
};

// Hàm tạo màu
const stringToColor = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash % 360);
  return `hsl(${h}, 70%, 45%)`;
};

export default function SchedulerApp() {
  const [inputText, setInputText] = useState("");
  const [events, setEvents] = useState([]);

  const handleParse = () => {
    let text = inputText.replace(/\t/g, " ").replace(/\u00A0/g, " ").replace(/\r\n/g, "\n");
    const lines = text.split("\n");
    const parsedEvents = [];
    let currentSub = null;
    
    const regexSubject = /([A-Z]{2,}\d{4,})\s*[-–]\s*(.+)/;
    const regexScheduleStrict = /(?:Thứ\s*)?([2-7]|CN|Chủ nhật)\s+([-\s\d]+)/i;
    const startOfWeek = moment().startOf('isoWeek'); 

    lines.forEach((line) => {
      let cleanLine = line.trim().replace(/\d{6,}/g, ""); 
      if (!cleanLine) return;

      const subMatch = cleanLine.match(regexSubject);
      if (subMatch && subMatch[1].length >= 4) {
        let name = subMatch[2].trim().replace(/\d+\.\d+$/, "").trim();
        currentSub = { code: subMatch[1], name: name };
        return;
      }

      if (currentSub) {
        if (cleanLine.includes("Tiết") || cleanLine.includes("Chưa biết")) return;

        const match = cleanLine.match(regexScheduleStrict);
        if (match) {
          let dayStr = match[1].toUpperCase();
          let dayOffset = (dayStr.includes("CN") || dayStr.includes("CHỦ")) ? 6 : parseInt(dayStr) - 2;
          
          const periods = match[2].match(/\d+/g)?.map(Number).filter(n => n >= 1 && n <= 16) || [];
          if (periods.length === 0) return;

          let room = "N/A";
          const roomMatch = cleanLine.match(/([HBCV]\d?-\d+|ONLINE|[A-Z][A-Z0-9]*-\d{3}|[A-Z]-\d{3})/i);
          if (roomMatch) room = roomMatch[0];

          const minP = Math.min(...periods);
          const maxP = Math.max(...periods);
          const startTimeConfig = PERIOD_TIMES[minP] || { start: 7, min: 0 };
          const endTimeConfig = PERIOD_TIMES[maxP] || { end: 8, minEnd: 0 };

          const dateBase = startOfWeek.clone().add(dayOffset, 'days');
          
          // Tạo Date object chính xác
          const startDate = dateBase.clone().set({ hour: startTimeConfig.start, minute: startTimeConfig.min }).toDate();
          const endDate = dateBase.clone().set({ hour: endTimeConfig.end, minute: endTimeConfig.minEnd }).toDate();

          parsedEvents.push({
            id: Math.random(),
            title: `${currentSub.code} - ${currentSub.name} \n(${room})`, // \n để xuống dòng trong ô
            start: startDate,
            end: endDate,
            resource: { room, code: currentSub.code }
          });
        }
      }
    });
    setEvents(parsedEvents);
  };

  const eventStyleGetter = (event) => {
    const backgroundColor = stringToColor(event.resource.code);
    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.95,
        color: 'white', // Chữ trong ô môn học vẫn màu trắng cho nổi
        border: 'none',
        display: 'block',
        fontSize: '12px'
      }
    };
  };

  return (
    // CONTAINER CHÍNH - ĐÃ SỬA CSS TẠI ĐÂY
    <div style={{ 
        maxWidth: "1200px",  // Giới hạn chiều rộng để không bị loãng
        margin: "0 auto",    // Canh giữa màn hình
        padding: "20px", 
        fontFamily: "'Segoe UI', Tahoma, sans-serif",
        color: "#333",       // ÉP MÀU CHỮ THÀNH ĐEN (Ghi đè mặc định của Vite)
        minHeight: "100vh",
        backgroundColor: "#f4f7f6"
    }}>
      <h1 style={{ textAlign: "center", color: "#005a8d", marginBottom: "20px" }}>
        React Schedule Parser (Vite Version)
      </h1>
      
      {/* KHUNG INPUT */}
      <div style={{ 
          marginBottom: "20px", 
          display: 'flex', 
          gap: '10px',
          background: "white",
          padding: "15px",
          borderRadius: "8px",
          boxShadow: "0 2px 5px rgba(0,0,0,0.05)"
      }}>
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Dán toàn bộ text thời khóa biểu vào đây..."
          style={{ 
              flex: 1, 
              height: "80px", 
              padding: "10px", 
              borderRadius: "5px", 
              border: "1px solid #ccc",
              fontFamily: "monospace",
              color: "#333", // Đảm bảo chữ trong ô nhập cũng màu đen
              background: "#fff"
          }}
        />
        <button 
          onClick={handleParse}
          style={{ 
              padding: "0 30px", 
              backgroundColor: "#005a8d", 
              color: "white", 
              border: "none", 
              borderRadius: "5px", 
              cursor: "pointer", 
              fontWeight: "bold",
              fontSize: "16px",
              transition: "0.2s"
          }}
        >
          XEM LỊCH
        </button>
      </div>

      {/* KHUNG LỊCH */}
      <div style={{ 
          height: "700px", 
          background: "white", 
          padding: "20px", 
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)", 
          borderRadius: "8px",
          color: "#333" // Ép màu chữ trong lịch thành đen lần nữa cho chắc
      }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          defaultView={Views.WEEK}
          views={['week', 'day', 'agenda']}
          step={60}
          timeslots={1}
          // min/max: Chỉ hiển thị từ 6h sáng đến 20h tối
          min={new Date(1970, 1, 1, 6, 0, 0)} 
          max={new Date(1970, 1, 1, 20, 0, 0)}
          eventPropGetter={eventStyleGetter}
          toolbar={true}
          formats={{
             dayHeaderFormat: 'dddd DD/MM'
          }}
          messages={{
              next: "Tiếp",
              previous: "Trước",
              today: "Hôm nay",
              month: "Tháng",
              week: "Tuần",
              day: "Ngày",
              agenda: "Lịch trình"
          }}
        />
      </div>
    </div>
  );
}