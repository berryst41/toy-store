package app.berryst.calbridge;

import android.app.Notification;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import java.util.regex.Pattern;

/**
 * 📦 배송 완료 알림 찾기 (v0.5.0)
 * 폰에 뜨는 알림(문자·카카오톡 알림톡·쿠팡·네이버 앱 팝업)을 보다가
 * "배송 완료 / 배달 완료 / 문 앞에 두었" 같은 말이 들어 있는 것만 AI 딸기 서버(ai_items, kind=delivery)로 보내요.
 * 그 밖의 알림은 읽기만 하고 버려요(어디에도 저장하지 않아요).
 * 딸기 앱이 이걸 보고 주문한 물건의 「도착 확인」 할 일을 체크해요.
 */
public class Delivery extends NotificationListenerService {
    static final Pattern DONE = Pattern.compile("배송\\s*(이\\s*)?완료|배달\\s*(이\\s*)?완료|배송\\s*완료되|배달\\s*완료되|도착\\s*완료|(문\\s*앞|문앞|현관|경비실|택배함|무인함)에\\s*(두었|놓았|보관|배송)|배송을\\s*완료|배달을\\s*완료");
    static final int MAX_TEXT = 200;

    /** 사용자가 폰 설정에서 '알림 읽기'를 허용했는지 */
    static boolean allowed(Context c) {
        String s = Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners");
        return s != null && s.contains(new ComponentName(c, Delivery.class).flattenToString());
    }

    @Override public void onNotificationPosted(StatusBarNotification sbn) {
        try {
            if (!Api.loggedIn(this) || sbn.getPackageName().equals(getPackageName())) return;
            Bundle x = sbn.getNotification().extras;
            String title = str(x.getCharSequence(Notification.EXTRA_TITLE));
            CharSequence big = x.getCharSequence(Notification.EXTRA_BIG_TEXT);
            String text = str(big != null ? big : x.getCharSequence(Notification.EXTRA_TEXT));
            String all = title + " " + text;
            if (!DONE.matcher(all).find()) return; // 배송 완료 알림이 아니면 그냥 넘겨요
            JSONObject d = new JSONObject()
                .put("at", iso(sbn.getPostTime()))
                .put("src", "phone")
                .put("app", appName(sbn.getPackageName()))
                .put("pkg", sbn.getPackageName())
                .put("title", cut(title, 80))
                .put("text", cut(text, MAX_TEXT));
            String id = "d" + Integer.toHexString((sbn.getPackageName() + all).hashCode()) + Long.toString(sbn.getPostTime() / 600000L, 36); // 같은 알림이 10분 안에 또 와도 한 번만
            queue(this, id, d);
            new Thread(() -> flush(this)).start();
        } catch (Exception ignore) { }
    }

    /** 인터넷이 없을 때를 대비해 폰 안에 잠깐 줄 세워 둬요 (보내면 바로 지워요) */
    static synchronized void queue(Context c, String id, JSONObject d) throws Exception {
        SharedPreferences p = Api.prefs(c);
        JSONArray q = new JSONArray(p.getString("deliv_q", "[]"));
        for (int i = 0; i < q.length(); i++) if (q.getJSONObject(i).optString("id").equals(id)) return;
        q.put(new JSONObject().put("id", id).put("data", d));
        while (q.length() > 30) q.remove(0);
        p.edit().putString("deliv_q", q.toString()).apply();
    }

    /** 줄 서 있는 배송 알림을 서버로 보내요. Sync.run 때도 한 번씩 불러요. */
    static synchronized int flush(Context c) {
        SharedPreferences p = Api.prefs(c);
        try {
            JSONArray q = new JSONArray(p.getString("deliv_q", "[]"));
            if (q.length() == 0) return 0;
            String uid = p.getString("uid", "");
            JSONArray rows = new JSONArray();
            for (int i = 0; i < q.length(); i++) {
                JSONObject it = q.getJSONObject(i);
                rows.put(new JSONObject().put("id", it.getString("id")).put("kind", "delivery").put("data", it.getJSONObject("data")).put("deleted", false).put("user_id", uid));
            }
            Api.http("POST", "/rest/v1/ai_items?on_conflict=id", Api.token(c), rows.toString(), "resolution=merge-duplicates,return=minimal");
            p.edit().putString("deliv_q", "[]").putLong("deliv_last", System.currentTimeMillis())
                .putInt("deliv_count", p.getInt("deliv_count", 0) + q.length()).remove("deliv_err").apply();
            return q.length();
        } catch (Exception e) {
            p.edit().putString("deliv_err", "📦 배송 알림을 못 보냈어요: " + e.getMessage()).apply();
            return 0;
        }
    }

    String appName(String pkg) {
        try { PackageManager pm = getPackageManager(); return String.valueOf(pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0))); }
        catch (Exception e) { return pkg; }
    }
    static String str(CharSequence s) { return s == null ? "" : s.toString().trim(); }
    static String cut(String s, int n) { return s.length() > n ? s.substring(0, n) + "…" : s; }
    static String iso(long ms) {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US); f.setTimeZone(TimeZone.getTimeZone("UTC"));
        return f.format(new Date(ms));
    }
}
