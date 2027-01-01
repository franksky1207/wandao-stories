// Presentation only: keep internal diagnostics out of normal player-facing copy.
export function playerMessage(error,{save=false}={}){
 const text=error?.message??String(error??'');
 if(/invalid export|checksum|namespace scope|JSON\.parse|Unexpected token|not a .*save|illegal exact world|invalid .*state/i.test(text))return '無法讀取這份存檔。請確認備份檔案，原有進度不會被覆蓋。';
 if(/another writer|stale or non-owning|write authority|revision conflict|stale writer/i.test(text))return '另一個分頁正在使用這份進度。請先接管遊戲，再重新操作。';
 if(/resolve current activity first|activity must continue|activity locked/i.test(text))return '請先完成目前活動，再繼續。';
 if(/foreground command unavailable|document hidden/i.test(text))return '請返回遊戲畫面後再試一次。';
 if(/quota|insufficient/i.test(text))return '目前額度不足，等待恢復後再試。';
 if(/IndexedDB|inspection blocked|transaction failed|repository closed/i.test(text))return '目前無法使用本機存檔，請確認瀏覽器的儲存權限，再試一次。';
 if(/existing formal save/i.test(text))return '此裝置已有遊戲進度。為避免覆蓋，請重新開啟遊戲。';
 if(/[\u3400-\u9fff]/.test(text))return text;
 return save?'目前無法完成存檔操作，原有進度會保留。請稍後重試。':'目前無法完成這個操作，請稍後再試。';
}
