-keep class com.sportsoverlap.finder.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class okhttp3.** { *; }
