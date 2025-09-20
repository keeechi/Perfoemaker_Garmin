import React, { useState, useRef } from "react";
import html2canvas from "html2canvas";

/**
 * Garminスクショ統合Webサービス（MVP UI）
 * - アップロード
 * - サマリー＋グラフ自動検出（ダミー実装）
 * - 並べ替え
 * - プライバシー保護設定
 * - 合成PNGダウンロード
 */
export default function GarminComposer() {
  const [uploads, setUploads] = useState([]);
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState([]);
  const [privacy, setPrivacy] = useState("hide_both"); // 既定は位置+時刻を隠す
  const [order, setOrder] = useState([]);
  const previewRef = useRef(null);

  // ファイルアップロード処理
  const handleUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const newItems = files.map((file, idx) => ({
      id: `${Date.now()}-${idx}`,
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    setUploads([...uploads, ...newItems]);

    // ダミー検出ロジック：
    // 最初の画像をサマリー、残りをチャートと仮定
    if (!summary && newItems.length > 0) {
      setSummary({ id: newItems[0].id, url: newItems[0].url, hasMap: false });
    }
    if (newItems.length > 1) {
      const newCharts = newItems.slice(1).map((f, i) => ({
        key: `項目${i + 1}`,
        imageId: f.id,
        url: f.url,
        score: 90,
        status: "complete",
      }));
      setCharts([...charts, ...newCharts]);
      setOrder((prev) => [...prev, ...newCharts.map((c) => c.key)]);
    }
  };

  // 並び順変更（簡易：上に移動/下に移動ボタン）
  const moveItem = (key, dir) => {
    const idx = order.indexOf(key);
    if (idx < 0) return;
    const newOrder = [...order];
    const swapIdx = dir === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= newOrder.length) return;
    [newOrder[idx], newOrder[swapIdx]] = [newOrder[swapIdx], newOrder[idx]];
    setOrder(newOrder);
  };

  // PNG出力
  const handleExport = async () => {
    if (!previewRef.current) return;
    const canvas = await html2canvas(previewRef.current, { useCORS: true });
    const link = document.createElement("a");
    link.download = "garmin-merged.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="p-4 font-sans">
      <h1 className="text-2xl font-bold mb-2">
        Garmin スクショ統合サービス (MVP)
      </h1>

      {/* アップロード */}
      <div className="mb-4">
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleUpload}
        />
      </div>

      {/* プライバシー設定 */}
      <div className="mb-4">
        <h2 className="font-semibold">プライバシー保護設定</h2>
        <label className="block">
          <input
            type="radio"
            value="none"
            checked={privacy === "none"}
            onChange={(e) => setPrivacy(e.target.value)}
          />{" "}
          保護しない
        </label>
        <label className="block">
          <input
            type="radio"
            value="hide_location"
            checked={privacy === "hide_location"}
            onChange={(e) => setPrivacy(e.target.value)}
          />{" "}
          位置情報を隠す
        </label>
        <label className="block">
          <input
            type="radio"
            value="hide_time"
            checked={privacy === "hide_time"}
            onChange={(e) => setPrivacy(e.target.value)}
          />{" "}
          時刻を隠す
        </label>
        <label className="block">
          <input
            type="radio"
            value="hide_both"
            checked={privacy === "hide_both"}
            onChange={(e) => setPrivacy(e.target.value)}
          />{" "}
          位置情報・時刻を隠す（既定）
        </label>
        <p className="text-sm text-gray-600 mt-1">
          ご注意：サマリーに地図が含まれている場合でも地図部分はマスクされません。
          地図を隠したい場合は「地図を含まないサマリー」を選んでください。
        </p>
      </div>

      {/* 並べ替え */}
      <div className="mb-4">
        <h2 className="font-semibold">表示順の調整</h2>
        <ul>
          {order.map((key) => (
            <li key={key} className="flex items-center mb-1">
              <span className="mr-2">{key}</span>
              <button
                className="px-2 py-1 text-sm bg-gray-200 rounded mr-1"
                onClick={() => moveItem(key, "up")}
              >
                ↑
              </button>
              <button
                className="px-2 py-1 text-sm bg-gray-200 rounded"
                onClick={() => moveItem(key, "down")}
              >
                ↓
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* プレビュー領域 */}
      <div
        ref={previewRef}
        className="border p-2 mb-4 max-w-lg bg-white inline-block"
      >
        {summary && (
          <div className="mb-4 border-b pb-2">
            <h3 className="font-semibold">サマリー</h3>
            <img src={summary.url} alt="summary" className="w-full" />
          </div>
        )}
        {order.map((key) => {
          const chart = charts.find((c) => c.key === key);
          if (!chart) return null;
          return (
            <div key={chart.key} className="mb-4">
              <h3 className="font-semibold">{chart.key}</h3>
              <img src={chart.url} alt={chart.key} className="w-full" />
            </div>
          );
        })}
      </div>

      {/* エクスポート */}
      <button
        className="px-4 py-2 bg-blue-600 text-white rounded"
        onClick={handleExport}
      >
        PNGとしてダウンロード
      </button>
    </div>
  );
}
