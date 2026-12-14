(function () {
  const categories = [
    "标准展位类",
    "品牌展位类",
    "茶歇展位类",
    "交洽会冠名",
    "洽谈区赞助",
    "交洽会赞助-会议用品",
    "交洽会广告类",
    "定制类",
  ];
  const imageAssetPrefix = "asset:image:";
  const imageMaxWidth = 1600;
  const imageMaxHeight = 1200;
  const imageQuality = 0.82;
  const imageCompressThreshold = 260000;
  let products = [];
  let activeCategory = "全部";
  let activeQuery = "";
  let currentLang = "zh";
  let adminUnlocked = false;
  let cloudSnapshot = "";
  let currentAdminProductId = products[0] ? products[0].id : "";
  let previewImages = [];
  let previewIndex = 0;
  let previewObjectUrl = "";

  const els = {
    pageTitle: document.getElementById("pageTitle"),
    eventDate: document.getElementById("eventDate"),
    eventLocation: document.getElementById("eventLocation"),
    eventAttendees: document.getElementById("eventAttendees"),
    searchInput: document.getElementById("searchInput"),
    categoryFilters: document.getElementById("categoryFilters"),
    clearFilters: document.getElementById("clearFilters"),
    totalCount: document.getElementById("totalCount"),
    photoCount: document.getElementById("photoCount"),
    draftCount: document.getElementById("draftCount"),
    resultHint: document.getElementById("resultHint"),
    productGrid: document.getElementById("productGrid"),
    emptyState: document.getElementById("emptyState"),
    sortSelect: document.getElementById("sortSelect"),
    drawer: document.getElementById("detailDrawer"),
    detailContent: document.getElementById("detailContent"),
    fileInput: document.getElementById("fileInput"),
    imagePreview: document.getElementById("imagePreview"),
    videoPreview: document.getElementById("videoPreview"),
    videoPreviewHint: document.getElementById("videoPreviewHint"),
    imagePreviewCounter: document.getElementById("imagePreviewCounter"),
    toast: document.getElementById("toast"),
    adminEntry: document.getElementById("adminEntry"),
    langToggle: document.getElementById("langToggle"),
    adminDrawer: document.getElementById("adminDrawer"),
    adminSearch: document.getElementById("adminSearch"),
    adminProductList: document.getElementById("adminProductList"),
    addProduct: document.getElementById("addProduct"),
    saveAdmin: document.getElementById("saveAdmin"),
    deleteProduct: document.getElementById("deleteProduct"),
    resetLocalData: document.getElementById("resetLocalData"),
    addSection: document.getElementById("addSection"),
    customSections: document.getElementById("customSections"),
    imageUpload: document.getElementById("imageUpload"),
    imageEditor: document.getElementById("imageEditor"),
    effectImageSection: document.getElementById("effectImageSection"),
    effectImageUpload: document.getElementById("effectImageUpload"),
    effectImageEditor: document.getElementById("effectImageEditor"),
    videoUpload: document.getElementById("videoUpload"),
    videoEditor: document.getElementById("videoEditor"),
    editName: document.getElementById("editName"),
    editNameEN: document.getElementById("editNameEN"),
    editCategory: document.getElementById("editCategory"),
    editCategoryEN: document.getElementById("editCategoryEN"),
    editType: document.getElementById("editType"),
    editTypeEN: document.getElementById("editTypeEN"),
    editPriceCN: document.getElementById("editPriceCN"),
    editPriceUSD: document.getElementById("editPriceUSD"),
    editVideo: document.getElementById("editVideo"),
    editHidden: document.getElementById("editHidden"),
    editBenefitsCN: document.getElementById("editBenefitsCN"),
    editBenefitsEN: document.getElementById("editBenefitsEN"),
    sellingPointsField: document.getElementById("sellingPointsField"),
    editSellingPoints: document.getElementById("editSellingPoints"),
    sellingPointsENField: document.getElementById("sellingPointsENField"),
    editSellingPointsEN: document.getElementById("editSellingPointsEN"),
    boothConfigField: document.getElementById("boothConfigField"),
    editBoothConfig: document.getElementById("editBoothConfig"),
    boothConfigENField: document.getElementById("boothConfigENField"),
    editBoothConfigEN: document.getElementById("editBoothConfigEN"),
    editSuitableCustomers: document.getElementById("editSuitableCustomers"),
    editMaterials: document.getElementById("editMaterials"),
    editNotes: document.getElementById("editNotes"),
    adminLogin: document.getElementById("adminLogin"),
    adminPasswordInput: document.getElementById("adminPasswordInput"),
    confirmAdminLogin: document.getElementById("confirmAdminLogin"),
    cancelAdminLogin: document.getElementById("cancelAdminLogin"),
  };

  hydrateEventInfo();
  bindEvents();
  applyLanguage();
  render();
  els.resultHint.textContent = "正在加载产品库…";
  loadStaticCatalog();

  async function loadStaticCatalog() {
    try {
      const response = await fetch("./catalog.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("产品库暂时无法读取，请稍后刷新页面。 / The catalog is temporarily unavailable. Please refresh later.");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("产品库数据格式不正确。 / The catalog data is invalid.");
      products = data.map(normalizeProduct);
      render();
    } catch (error) {
      products = [];
      render();
      els.resultHint.textContent = error.message || "连接失败，请检查网络后刷新页面。 / Connection failed. Please check your network and refresh.";
    }
  }

  function hydrateEventInfo() {
    const info = window.EVENT_INFO || {};
    els.pageTitle.textContent = info.pageTitle || "2027曼谷交洽会销售产品库";
    els.eventDate.textContent = info.date || "2027年4月20日-23日";
    els.eventLocation.textContent = info.location || "泰国 · 曼谷";
    els.eventAttendees.textContent = `参会人数：${info.attendees || "4000+"}`;
  }

  function applyLanguage() {
    const zh = currentLang === "zh";
    els.langToggle.textContent = zh ? "EN" : "中文";
    document.documentElement.lang = zh ? "zh-CN" : "en";
    els.pageTitle.textContent = zh ? "2027曼谷交洽会销售产品库" : "2027 Bangkok Conference Sales Product Library";
    els.eventDate.textContent = zh ? "2027年4月20日-23日" : "20th–23rd Apr, 2027";
    els.eventLocation.textContent = zh ? "泰国 · 曼谷" : "Bangkok, Thailand";
    els.eventAttendees.textContent = zh ? "参会人数：4000+" : "Attendees: 4000+";
    document.querySelector(".search-card label").textContent = zh ? "全局搜索" : "Global Search";
    els.searchInput.placeholder = zh
      ? "搜索产品名称、类型、权益、卖点、价格"
      : "Search product name, type, benefits, selling points, or price";
    document.querySelector(".block-title span").textContent = zh ? "分类筛选" : "Product Groups";
    els.clearFilters.textContent = zh ? "清空" : "Clear";
    document.querySelector("#totalCount + span").textContent = zh ? "产品总数" : "Products";
    document.querySelector("#photoCount + span").textContent = zh ? "带图片" : "With Images";
    document.querySelector("#draftCount + span").textContent = zh ? "待完善" : "Draft";
    document.querySelector(".content-head h2").textContent = zh ? "产品卡片" : "Product Cards";
    els.sortSelect.options[0].textContent = zh ? "默认排序" : "Default";
    els.sortSelect.options[1].textContent = zh ? "国内价格从高到低" : "USD price: high to low";
    els.sortSelect.options[2].textContent = zh ? "国内价格从低到高" : "USD price: low to high";
  }

  function bindEvents() {
    els.searchInput.addEventListener("input", (event) => {
      activeQuery = event.target.value.trim().toLowerCase();
      renderCards();
    });

    els.clearFilters.addEventListener("click", () => {
      activeCategory = "全部";
      activeQuery = "";
      els.searchInput.value = "";
      render();
    });

    els.sortSelect.addEventListener("change", renderCards);

    els.productGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-product-id]");
      if (!button) return;
      openDetail(button.dataset.productId);
    });

    els.drawer.addEventListener("click", (event) => {
      if (event.target.matches("[data-close]")) closeDetail();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (!els.imagePreview.hidden) {
          closePreview();
          return;
        }
        if (!els.videoPreview.hidden) {
          closeVideoPreview();
          return;
        }
        closeDetail();
      }
      if (!els.imagePreview.hidden && event.key === "ArrowLeft") {
        event.preventDefault();
        showPreviewAt(previewIndex - 1);
      }
      if (!els.imagePreview.hidden && event.key === "ArrowRight") {
        event.preventDefault();
        showPreviewAt(previewIndex + 1);
      }
    });

    on(els.fileInput, "change", importFile);

    els.imagePreview.querySelector("[data-preview-close]").addEventListener("click", closePreview);
    els.imagePreview.querySelector("[data-preview-prev]").addEventListener("click", () => showPreviewAt(previewIndex - 1));
    els.imagePreview.querySelector("[data-preview-next]").addEventListener("click", () => showPreviewAt(previewIndex + 1));
    els.imagePreview.addEventListener("click", (event) => {
      if (event.target === els.imagePreview) closePreview();
    });
    on(els.langToggle, "click", () => {
      currentLang = currentLang === "zh" ? "en" : "zh";
      applyLanguage();
      render();
    });
    els.videoPreview.querySelector("button").addEventListener("click", closeVideoPreview);
    els.videoPreview.addEventListener("click", (event) => {
      if (event.target === els.videoPreview) closeVideoPreview();
    });

    on(els.adminEntry, "click", openAdminWithPassword);
    on(els.confirmAdminLogin, "click", confirmAdminLogin);
    on(els.cancelAdminLogin, "click", closeAdminLogin);
    on(els.adminLogin, "click", (event) => {
      if (event.target === els.adminLogin) closeAdminLogin();
    });
    on(els.adminPasswordInput, "keydown", (event) => {
      if (event.key === "Enter") confirmAdminLogin();
    });
    on(els.adminDrawer, "click", (event) => {
      if (event.target.matches("[data-admin-close]")) closeAdmin();
    });
    on(els.adminSearch, "input", renderAdminList);
    on(els.editCategory, "change", toggleBoothAdminSections);
    on(els.addProduct, "click", addAdminProduct);
    on(els.saveAdmin, "click", saveAdminChanges);
    on(els.deleteProduct, "click", deleteAdminProduct);
    on(els.resetLocalData, "click", resetLocalAdminData);
    on(els.addSection, "click", addCustomSection);
    on(els.imageUpload, "change", uploadAdminImages);
    on(els.effectImageUpload, "change", uploadAdminEffectImages);
    on(els.videoUpload, "change", uploadAdminVideo);
  }

  function on(element, eventName, handler) {
    if (element) element.addEventListener(eventName, handler);
  }

  function render() {
    renderStats();
    renderFilters();
    renderCards();
  }

  function renderStats() {
    const visibleProducts = getVisibleProducts();
    els.totalCount.textContent = visibleProducts.length;
    els.photoCount.textContent = visibleProducts.filter((item) => item.images.length).length;
    els.draftCount.textContent = visibleProducts.filter((item) => item.draft).length;
  }

  function renderFilters() {
    const counts = countByCategory();
    const all = [{ name: "全部", count: getVisibleProducts().length }].concat(
      categories.map((name) => ({ name, count: counts[name] || 0 }))
    );
    els.categoryFilters.innerHTML = all
      .map(
        (item) => `
          <button class="filter-chip ${item.name === activeCategory ? "active" : ""}" type="button" data-category="${escapeAttr(
          item.name
        )}">
            <span>${escapeHtml(groupLabel(item.name))}</span>
            <small>${item.count}</small>
          </button>
        `
      )
      .join("");

    els.categoryFilters.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        activeCategory = button.dataset.category;
        renderFilters();
        renderCards();
      });
    });
  }

  function renderCards() {
    const list = getFilteredProducts();
    els.resultHint.textContent =
      currentLang === "zh" ? `当前显示 ${list.length} / ${products.length} 个产品` : `Showing ${list.length} of ${products.length} products`;
    els.emptyState.hidden = list.length > 0;
    els.emptyState.querySelector("b").textContent = t("没有找到匹配产品", "No matching products");
    els.emptyState.querySelector("span").textContent = t("换一个关键词，或清空分类筛选后再试。", "Try another keyword or clear the filters.");
    els.productGrid.innerHTML = list.map(renderCard).join("");
    hydrateMediaImages(els.productGrid);
  }

  function renderCard(product) {
    const image = product.images[0];
    const benefit = firstUseful(currentLang === "zh" ? product.benefitsCN : product.benefitsEN, t("暂无权益摘要", "No benefit summary yet"));
    const selling = firstUseful(getCoreSellingPoints(product), t("适合现场品牌曝光与商务转化。", "Built for on-site exposure and lead conversion."));
    const showSellingPoints = product.category !== "展位类" && !product.hideSellingPoints;
    return `
      <article class="product-card">
        <div class="card-media">
          ${
            image
              ? renderImageElement(image, product.name, "lazy")
              : `<div class="media-placeholder">${escapeHtml(productCategoryLabel(product))}<br>${t("待补现场图", "Image pending")}</div>`
          }
          ${product.draft ? `<span class="pill draft-badge">待完善</span>` : ""}
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <div>
              <h3>${escapeHtml(productName(product))}</h3>
              <div class="subline">
                <span class="tag">${escapeHtml(productTypeLabel(product))}</span>
              </div>
            </div>
            <div class="price">${displayPrice(product)}</div>
          </div>
          <div class="summary">
            <div><b>${t("核心权益", "Key Benefits")}</b><p>${escapeHtml(benefit)}</p></div>
            ${showSellingPoints ? `<div><b>${t("核心卖点", "Key Selling Points")}</b><p>${escapeHtml(selling)}</p></div>` : ""}
          </div>
          <button class="detail-button" type="button" data-product-id="${escapeAttr(product.id)}">${t("查看详情", "View Details")}</button>
        </div>
      </article>
    `;
  }

  function getFilteredProducts() {
    const query = activeQuery;
    let list = getVisibleProducts().filter((product) => activeCategory === "全部" || product.salesGroup === activeCategory);
    if (query) {
      list = list.filter((product) => searchableText(product).includes(query));
    }

    const sort = els.sortSelect.value;
    const sorted = [...list];
    const priceKey = currentLang === "zh" ? "priceCN" : "priceUSD";
    if (sort === "priceDesc") sorted.sort((a, b) => numberValue(b[priceKey]) - numberValue(a[priceKey]));
    if (sort === "priceAsc") sorted.sort((a, b) => numberValue(a[priceKey]) - numberValue(b[priceKey]));
    return sorted;
  }

  function getVisibleProducts() {
    return products.filter((product) => !product.hidden);
  }

  function openDetail(productId) {
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    els.detailContent.innerHTML = renderDetail(product);
    els.drawer.classList.add("open");
    els.drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    els.detailContent.querySelectorAll("[data-preview]").forEach((button) => {
      button.addEventListener("click", () => {
        const buttons = Array.from(els.detailContent.querySelectorAll("[data-preview]"));
        previewImages = buttons.map((item) => item.dataset.preview).filter(Boolean);
        const index = Math.max(0, previewImages.indexOf(button.dataset.preview));
        openPreview(button.dataset.preview, index);
      });
    });
    hydrateMediaImages(els.detailContent);
    hydrateMediaVideos(els.detailContent);
  }

  function closeDetail() {
    els.drawer.classList.remove("open");
    els.drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderDetail(product) {
    const modules = productSpecificModules(product);
    const showSellingPoints = product.category !== "展位类" && !product.hideSellingPoints;
    return `
      <header class="detail-hero">
        <div class="hero-tags">
          <span class="tag">${escapeHtml(productCategoryLabel(product))}</span>
          <span class="tag">${escapeHtml(productTypeLabel(product))}</span>
          ${product.draft ? `<span class="tag">${t("待完善", "Draft")}</span>` : ""}
        </div>
        <h2 id="detailTitle">${escapeHtml(productName(product))}</h2>
        <div class="event-meta">
          ${
            currentLang === "zh"
              ? `<span>国内价：${escapeHtml(formatPrice(product.priceCN))}</span><span>海外价：${escapeHtml(formatUsd(product.priceUSD))}</span>`
              : `<span>USD Price: ${escapeHtml(formatUsd(product.priceUSD))}</span>`
          }
        </div>
      </header>
      <div class="detail-body">
        ${section(t("基础信息", "Basic Info"), renderInfoGrid(product))}
        ${modules ? section(modules.title, modules.html) : ""}
        ${section(t("产品权益", "Benefits"), renderList(currentLang === "zh" ? product.benefitsCN : product.benefitsEN))}
        ${showSellingPoints ? section(t("核心卖点", "Key Selling Points"), renderList(getCoreSellingPoints(product))) : ""}
        ${renderCustomSections(product)}
        ${section(t("现场图片", "Images"), renderGallery(product))}
        ${product.category === "展位类" ? section(t("场地图", "Floor Plan"), renderBoothMapLink()) : ""}
        ${section(t("视频", "Video"), renderResources(product))}
        ${section(t("注意事项", "Notes"), `<p class="copy-block">${escapeHtml(displayNotes(product))}</p>`)}
      </div>
    `;
  }

  function renderInfoGrid(product) {
    const items = [
      [t("产品名称", "Product Name"), productName(product)],
      [t("产品类型", "Product Group"), productTypeLabel(product)],
      ...(currentLang === "zh"
        ? [
            ["国内价格", formatPrice(product.priceCN)],
            ["海外价格", formatUsd(product.priceUSD)],
          ]
        : [["USD Price", formatUsd(product.priceUSD)]]),
    ];
    if (product.category === "展位类") {
      const booth = deriveBoothInfo(product);
      items.push([t("面积", "Area"), booth.area], [t("展位配置", "Booth Setup"), booth.config]);
    }
    return `<div class="info-grid">${items
      .map((item) => `<div class="info-item"><span>${escapeHtml(item[0])}</span><b>${escapeHtml(item[1])}</b></div>`)
      .join("")}</div>`;
  }

  function productSpecificModules(product) {
    if (product.category === "活动类") {
      const info = deriveActivityInfo(product);
      return {
        title: t("活动合作类模块", "Event Partnership Details"),
        html: `<div class="info-grid">
          ${infoItem(t("合作场景", "Partnership Scene"), info.scene)}
          ${infoItem(t("活动流程", "Event Flow"), info.process)}
          ${infoItem(t("嘉宾权益", "Guest Benefits"), info.guest)}
          ${infoItem(t("现场执行内容", "On-site Execution"), info.execution)}
          ${infoItem(t("宣传权益", "Promotion Benefits"), info.promotion)}
        </div>`,
      };
    }

    return null;
  }

  function renderGallery(product) {
    if (product.category === "展位类") {
      return `
        <div class="gallery-block">
          <h4>${t("效果图", "Renderings")}</h4>
          ${renderImageGroup(product.effectImages || [], productName(product), t("效果图", "rendering"))}
        </div>
        <div class="gallery-block">
          <h4>${t("现场照片", "On-site Photos")}</h4>
          ${renderImageGroup(product.images || [], productName(product), t("现场图片", "on-site image"))}
        </div>
      `;
    }
    return renderImageGroup(product.images || [], productName(product), t("现场图片", "on-site image"));
  }

  function renderImageGroup(images, productName, label) {
    if (!images.length) return `<div class="empty-media">${t(`暂无${label}。`, `No ${label} available.`)}</div>`;
    return `<div class="gallery">${images
      .map(
        (src) => `
          <button type="button" data-preview="${escapeAttr(src)}">
            ${renderImageElement(src, `${productName}${label}`, "lazy")}
          </button>
        `
      )
      .join("")}</div>`;
  }

  function renderImageElement(src, alt, loading = "") {
    const loadingAttr = loading ? ` loading="${escapeAttr(loading)}"` : "";
    if (isImageAssetRef(src)) {
      return `<img data-image-asset-id="${escapeAttr(imageAssetId(src))}" alt="${escapeAttr(alt)}"${loadingAttr}>`;
    }
    return `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}"${loadingAttr}>`;
  }

  function renderResources(product) {
    const video = renderVideoResource(product);
    return `<div class="resource-card"><b>${t("视频", "Video")}</b>${video}</div>`;
  }

  function renderBoothMapLink() {
    return `<a class="map-button" href="https://www.jctrans.com/en/event-conference-2027Thailand-boothSelection/" target="_blank" rel="noopener">${t("查看官网场地图", "View Official Floor Plan")}</a>`;
  }

  function renderVideoResource(productOrVideo) {
    const product = typeof productOrVideo === "object" && productOrVideo !== null ? productOrVideo : null;
    const videoAsset = product ? product.videoAsset : null;
    const video = product ? product.video : productOrVideo;
    if (videoAsset && videoAsset.id) {
      return `<div class="video-player-frame">
        <div class="video-placeholder" data-video-asset-id="${escapeAttr(videoAsset.id)}">${t("正在加载视频", "Loading video")}：${escapeHtml(
        videoAsset.name || t("已上传视频", "Uploaded video")
      )}</div>
        <button class="video-expand-button" type="button" data-video-open-asset="${escapeAttr(videoAsset.id)}">${t("放大播放", "Enlarge")}</button>
      </div>`;
    }
    if (!video) return `<span>${t("待上传视频链接或素材编号", "No video uploaded yet")}</span>`;
    if (isVideoData(video) || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(video)) {
      return `<div class="video-player-frame">
        <video class="resource-video" src="${escapeAttr(video)}" controls preload="metadata" playsinline></video>
        <button class="video-expand-button" type="button" data-video-open-src="${escapeAttr(video)}">${t("放大播放", "Enlarge")}</button>
      </div>`;
    }
    if (/^https?:\/\//i.test(video)) {
      return `<a class="resource-link" href="${escapeAttr(video)}" target="_blank" rel="noopener">${t("打开视频链接", "Open video link")}</a>`;
    }
    return `<span>${escapeHtml(video)}</span>`;
  }

  function isVideoData(value) {
    return /^data:video\//i.test(String(value || ""));
  }

  function isImageAssetRef(value) {
    return String(value || "").startsWith(imageAssetPrefix);
  }

  function imageAssetId(value) {
    return String(value || "").slice(imageAssetPrefix.length);
  }

  async function hydrateMediaVideos(root) {
    const placeholders = Array.from(root.querySelectorAll("[data-video-asset-id]"));
    for (const placeholder of placeholders) {
      try {
        const record = await getMediaRecord(placeholder.dataset.videoAssetId);
        if (!record || !record.file) {
          placeholder.textContent = t("视频文件暂时无法播放。", "This video is currently unavailable.");
          continue;
        }
        const url = URL.createObjectURL(record.file);
        const video = document.createElement("video");
        video.className = "resource-video";
        video.src = url;
        video.controls = true;
        video.preload = "metadata";
        video.playsInline = true;
        attachVideoTrackWarning(video);
        placeholder.replaceWith(video);
      } catch (error) {
        placeholder.textContent = t("视频加载失败，请重新上传或改用视频链接。", "Video failed to load. Please upload it again or use a video link.");
      }
    }
    bindVideoOpenButtons(root);
    root.querySelectorAll("video.resource-video").forEach(attachVideoTrackWarning);
  }

  async function hydrateMediaImages(root) {
    const images = Array.from(root.querySelectorAll("img[data-image-asset-id]"));
    for (const image of images) {
      try {
        const record = await getMediaRecord(image.dataset.imageAssetId);
        if (!record || !record.file) continue;
        image.src = URL.createObjectURL(record.file);
      } catch (error) {
        console.warn("Image asset loading failed", error);
      }
    }
  }

  function bindVideoOpenButtons(root) {
    root.querySelectorAll("[data-video-open-src]").forEach((button) => {
      button.addEventListener("click", () => openVideoPreview({ src: button.dataset.videoOpenSrc }));
    });
    root.querySelectorAll("[data-video-open-asset]").forEach((button) => {
      button.addEventListener("click", () => openVideoPreview({ assetId: button.dataset.videoOpenAsset }));
    });
  }

  async function openVideoPreview({ src, assetId }) {
    const video = els.videoPreview.querySelector("video");
    closeVideoPreview(false);
    let videoSrc = src;
    if (assetId) {
      const record = await getMediaRecord(assetId);
      if (!record || !record.file) {
        showToast(t("视频文件暂时无法播放。", "This video is currently unavailable."));
        return;
      }
      videoSrc = URL.createObjectURL(record.file);
    }
    video.src = videoSrc;
    video.className = "preview-video";
    els.videoPreviewHint.textContent = "";
    attachVideoTrackWarning(video, els.videoPreviewHint);
    els.videoPreview.hidden = false;
    try {
      await video.play();
    } catch (error) {
      // Some browsers require the user to press play manually.
    }
    const fullscreenTarget = els.videoPreview.requestFullscreen ? els.videoPreview : video;
    if (fullscreenTarget.requestFullscreen) {
      fullscreenTarget.requestFullscreen().catch(() => {});
    }
  }

  function closeVideoPreview(clearHidden = true) {
    if (!els.videoPreview) return;
    const video = els.videoPreview.querySelector("video");
    video.pause();
    if (video.src && video.src.startsWith("blob:")) URL.revokeObjectURL(video.src);
    video.removeAttribute("src");
    video.load();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (clearHidden) els.videoPreview.hidden = true;
  }

  function attachVideoTrackWarning(video, target) {
    if (video.dataset.warningBound) return;
    video.dataset.warningBound = "true";
    video.addEventListener("loadedmetadata", () => {
      const warning =
        video.videoWidth === 0
          ? t(
              "当前视频只有声音没有画面，通常是 HEVC/H.265 编码不被浏览器支持。请先用 scripts/convert-videos.ps1 转成 -web.mp4 后再上传。",
              "This video has audio but no picture. It is usually HEVC/H.265, which this browser cannot display. Please convert it to -web.mp4 first."
            )
          : "";
      if (target) target.textContent = warning;
      if (warning && video.parentElement && !video.parentElement.querySelector(".video-warning")) {
        const note = document.createElement("p");
        note.className = "video-warning";
        note.textContent = warning;
        video.insertAdjacentElement("afterend", note);
      }
    });
  }

  function renderCustomSections(product) {
    if (currentLang === "en") return "";
    const sections = Array.isArray(product.customSections) ? product.customSections : [];
    return sections
      .filter((item) => item.title || item.body)
      .map((item) => section(item.title || "自定义板块", `<p class="copy-block">${escapeHtml(item.body || "待补充")}</p>`))
      .join("");
  }

  function section(title, html) {
    return `<section class="section"><h3>${escapeHtml(title)}</h3><div class="section-content">${html}</div></section>`;
  }

  function renderList(text) {
    const items = splitText(text);
    if (!items.length) return `<div class="empty-media">${t("待补充", "To be added")}</div>`;
    return `<ol class="text-list">${items.map((item) => `<li>${escapeHtml(cleanNumber(item))}</li>`).join("")}</ol>`;
  }

  function infoItem(label, value) {
    return `<div class="info-item"><span>${escapeHtml(label)}</span><b>${escapeHtml(value || t("待确认", "To be confirmed"))}</b></div>`;
  }

  function openPreview(src, index = 0) {
    if (!previewImages.length) previewImages = [src];
    previewIndex = Math.max(0, index);
    els.imagePreview.hidden = false;
    showPreviewAt(previewIndex);
  }

  async function showPreviewAt(index) {
    if (!previewImages.length) return;
    previewIndex = (index + previewImages.length) % previewImages.length;
    const image = els.imagePreview.querySelector("img");
    const src = previewImages[previewIndex];
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = "";
    }
    if (isImageAssetRef(src)) {
      const record = await getMediaRecord(imageAssetId(src));
      if (record && record.file) {
        previewObjectUrl = URL.createObjectURL(record.file);
        image.src = previewObjectUrl;
      }
    } else {
      image.src = src;
    }
    els.imagePreviewCounter.textContent = `${previewIndex + 1} / ${previewImages.length}`;
    const single = previewImages.length <= 1;
    els.imagePreview.querySelector("[data-preview-prev]").hidden = single;
    els.imagePreview.querySelector("[data-preview-next]").hidden = single;
    els.imagePreviewCounter.hidden = single;
  }

  function closePreview() {
    els.imagePreview.hidden = true;
    els.imagePreview.querySelector("img").removeAttribute("src");
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = "";
    previewImages = [];
    previewIndex = 0;
  }

  function openAdminWithPassword() {
    if (!adminUnlocked) {
      openAdminLogin();
      return;
    }
    openAdminPanel();
  }

  function openAdminLogin() {
    els.adminLogin.hidden = false;
    els.adminPasswordInput.value = "";
    setTimeout(() => els.adminPasswordInput.focus(), 0);
  }

  function closeAdminLogin() {
    els.adminLogin.hidden = true;
  }

  async function confirmAdminLogin() {
    els.confirmAdminLogin.disabled = true;
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: els.adminPasswordInput.value }),
      });
      if (!response.ok) {
        showToast(response.status === 429 ? "尝试次数过多，请稍后再试。" : "密码不正确，管理后台未打开。");
        els.adminPasswordInput.select();
        return;
      }
      adminUnlocked = true;
      closeAdminLogin();
      openAdminPanel();
    } catch {
      showToast("登录失败，请检查网络后重试。");
    } finally {
      els.confirmAdminLogin.disabled = false;
    }
  }

  function openAdminPanel() {
    if (!products.length) addAdminProduct(false);
    currentAdminProductId = currentAdminProductId || products[0].id;
    renderAdminList();
    loadAdminProduct(currentAdminProductId);
    els.adminDrawer.classList.add("open");
    els.adminDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAdmin() {
    saveCurrentAdminDraft();
    els.adminDrawer.classList.remove("open");
    els.adminDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderAdminList() {
    const keyword = (els.adminSearch.value || "").trim().toLowerCase();
    const list = products.filter((item) => !keyword || searchableText(item).includes(keyword));
    els.adminProductList.innerHTML = list
      .map(
        (item) => `
          <button class="admin-product ${item.id === currentAdminProductId ? "active" : ""}" type="button" data-admin-product-id="${escapeAttr(
          item.id
        )}">
            <b>${escapeHtml(item.name)}</b>
            <span>${item.hidden ? "已隐藏 · " : ""}${escapeHtml(item.category)} · ${escapeHtml(formatPrice(item.priceCN))}</span>
          </button>
        `
      )
      .join("");
    els.adminProductList.querySelectorAll("[data-admin-product-id]").forEach((button) => {
      button.addEventListener("click", () => {
        saveCurrentAdminDraft();
        currentAdminProductId = button.dataset.adminProductId;
        renderAdminList();
        loadAdminProduct(currentAdminProductId);
      });
    });
  }

  function loadAdminProduct(productId) {
    const product = products.find((item) => item.id === productId) || products[0];
    if (!product) return;
    currentAdminProductId = product.id;
    els.editName.value = product.name || "";
    els.editNameEN.value = product.nameEN || "";
    els.editCategory.value = product.category || "赞助类";
    els.editCategoryEN.value = product.categoryEN || "";
    els.editType.value = product.type || "";
    els.editTypeEN.value = product.typeEN || "";
    els.editPriceCN.value = product.priceCN || "";
    els.editPriceUSD.value = product.priceUSD || "";
    els.editVideo.value = product.video || "";
    els.editHidden.checked = Boolean(product.hidden);
    els.editBenefitsCN.value = product.benefitsCN || "";
    els.editBenefitsEN.value = product.benefitsEN || "";
    els.editSellingPoints.value = product.sellingPoints || "";
    els.editSellingPointsEN.value = product.sellingPointsEN || "";
    els.editBoothConfig.value = product.boothConfig || "";
    els.editBoothConfigEN.value = product.boothConfigEN || "";
    els.editSuitableCustomers.value = product.suitableCustomers || "";
    els.editMaterials.value = product.materials || "";
    els.editNotes.value = product.notes || "";
    renderCustomSectionEditor(product);
    renderVideoEditor(product);
    renderImageEditor(product);
    toggleBoothAdminSections();
    renderEffectImageEditor(product);
  }

  function saveCurrentAdminDraft() {
    const index = products.findIndex((item) => item.id === currentAdminProductId);
    if (index < 0) return;
    const current = products[index];
    const updated = normalizeProduct({
      ...current,
      name: els.editName.value.trim() || "未命名产品",
      nameEN: els.editNameEN.value.trim(),
      category: els.editCategory.value,
      categoryEN: els.editCategoryEN.value.trim(),
      type: els.editType.value.trim() || els.editCategory.value,
      typeEN: els.editTypeEN.value.trim(),
      priceCN: els.editPriceCN.value.trim(),
      priceUSD: els.editPriceUSD.value.trim(),
      video: els.editVideo.value.trim(),
      hidden: els.editHidden.checked,
      videoAsset: els.editVideo.value.trim() ? null : current.videoAsset,
      benefitsCN: els.editBenefitsCN.value.trim(),
      benefitsEN: els.editBenefitsEN.value.trim(),
      sellingPoints: els.editSellingPoints.value.trim(),
      sellingPointsEN: els.editSellingPointsEN.value.trim(),
      boothConfig: els.editBoothConfig.value.trim(),
      boothConfigEN: els.editBoothConfigEN.value.trim(),
      suitableCustomers: els.editSuitableCustomers.value.trim(),
      materials: els.editMaterials.value.trim(),
      notes: els.editNotes.value.trim(),
      customSections: collectCustomSections(),
      images: current.images,
      effectImages: current.effectImages,
    });
    updated.id = current.id;
    products[index] = updated;
  }

  async function saveAdminChanges() {
    saveCurrentAdminDraft();
    showToast("正在整理图片并保存...");
    try {
      await prepareProductsForPersist();
    } catch (error) {
      showToast(`保存失败：${error.message}`);
      return;
    }
    if (!(await persistProducts())) return;
    render();
    renderAdminList();
    loadAdminProduct(currentAdminProductId);
    showToast("已保存，前台产品库已更新。");
  }

  function addAdminProduct(openAfterAdd = true) {
    saveCurrentAdminDraft();
    const product = normalizeProduct({
      id: `custom-${Date.now()}`,
      name: "新产品",
      nameEN: "",
      type: "定制类",
      typeEN: "",
      category: "定制类",
      categoryEN: "",
      priceCN: "",
      priceUSD: "",
      hidden: false,
      benefitsCN: "",
      benefitsEN: "",
      sellingPoints: "",
      sellingPointsEN: "",
      boothConfig: "",
      boothConfigEN: "",
      suitableCustomers: suitableByCategory("定制类"),
      materials: "",
      notes: "",
      images: [],
      effectImages: [],
      customSections: [],
      draft: true,
    });
    products.unshift(product);
    currentAdminProductId = product.id;
    if (openAfterAdd) {
      renderAdminList();
      loadAdminProduct(product.id);
      showToast("已新增产品，请编辑后保存。");
    }
  }

  async function deleteAdminProduct() {
    const product = products.find((item) => item.id === currentAdminProductId);
    if (!product) return;
    if (!window.confirm(`确定删除“${product.name}”吗？`)) return;
    if (product.videoAsset && product.videoAsset.id) await deleteMediaRecord(product.videoAsset.id);
    products = products.filter((item) => item.id !== currentAdminProductId);
    currentAdminProductId = products[0] ? products[0].id : "";
    if (!products.length) addAdminProduct(false);
    if (!(await persistProducts())) return;
    render();
    renderAdminList();
    loadAdminProduct(currentAdminProductId || products[0].id);
    showToast("已删除当前产品。");
  }

  async function resetLocalAdminData() {
    await loadCloudCatalog();
    renderAdminList();
    if (currentAdminProductId) loadAdminProduct(currentAdminProductId);
    showToast("已重新读取云端数据。");
  }

  function addCustomSection() {
    saveCurrentAdminDraft();
    const product = products.find((item) => item.id === currentAdminProductId);
    if (!product) return;
    product.customSections = product.customSections || [];
    product.customSections.push({ title: "新板块", body: "" });
    renderCustomSectionEditor(product);
  }

  function renderCustomSectionEditor(product) {
    const sections = Array.isArray(product.customSections) ? product.customSections : [];
    els.customSections.innerHTML = sections.length
      ? sections
          .map(
            (item, index) => `
              <div class="custom-section-row" data-section-index="${index}">
                <input type="text" value="${escapeAttr(item.title || "")}" placeholder="板块标题" data-section-title>
                <textarea rows="4" placeholder="板块内容" data-section-body>${escapeHtml(item.body || "")}</textarea>
                <button class="link-button" type="button" data-remove-section>删除板块</button>
              </div>
            `
          )
          .join("")
      : `<div class="empty-media">暂无自定义板块</div>`;
    els.customSections.querySelectorAll("[data-remove-section]").forEach((button) => {
      button.addEventListener("click", () => {
        const row = button.closest("[data-section-index]");
        saveCurrentAdminDraft();
        const current = products.find((item) => item.id === currentAdminProductId);
        current.customSections.splice(Number(row.dataset.sectionIndex), 1);
        renderCustomSectionEditor(current);
      });
    });
  }

  function collectCustomSections() {
    return Array.from(els.customSections.querySelectorAll("[data-section-index]"))
      .map((row) => ({
        title: row.querySelector("[data-section-title]").value.trim(),
        body: row.querySelector("[data-section-body]").value.trim(),
      }))
      .filter((item) => item.title || item.body);
  }

  function renderImageEditor(product) {
    renderManagedImageEditor(els.imageEditor, product, "images", "图片", "暂无图片，点击“上传图片”添加。");
  }

  function renderEffectImageEditor(product) {
    renderManagedImageEditor(els.effectImageEditor, product, "effectImages", "效果图", "暂无效果图，展位产品可点击“上传效果图”添加。");
  }

  function toggleBoothAdminSections() {
    const isBooth = els.editCategory.value === "展位类";
    if (els.effectImageSection) els.effectImageSection.hidden = !isBooth;
    if (els.boothConfigField) els.boothConfigField.hidden = !isBooth;
    if (els.boothConfigENField) els.boothConfigENField.hidden = !isBooth;
    if (els.sellingPointsField) els.sellingPointsField.hidden = isBooth;
    if (els.sellingPointsENField) els.sellingPointsENField.hidden = isBooth;
  }

  function renderManagedImageEditor(container, product, imageKey, altSuffix, emptyText) {
    const images = Array.isArray(product[imageKey]) ? product[imageKey] : [];
    container.innerHTML = images.length
      ? images
          .map(
            (src, index) => `
              <div class="image-edit-item">
                ${renderImageElement(src, `${product.name}${altSuffix}`)}
                <div class="image-edit-actions">
                  <button class="link-button" type="button" data-move-image="${imageKey}" data-image-index="${index}" data-image-direction="-1" ${
              index === 0 ? "disabled" : ""
            }>上移</button>
                  <button class="link-button" type="button" data-move-image="${imageKey}" data-image-index="${index}" data-image-direction="1" ${
              index === images.length - 1 ? "disabled" : ""
            }>下移</button>
                  <button class="link-button" type="button" data-remove-image="${imageKey}" data-image-index="${index}">删除</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="empty-media">${emptyText}</div>`;
    hydrateMediaImages(container);
    container.querySelectorAll("[data-move-image]").forEach((button) => {
      button.addEventListener("click", () => {
        saveCurrentAdminDraft();
        const current = products.find((item) => item.id === currentAdminProductId);
        if (!current) return;
        const list = Array.isArray(current[imageKey]) ? current[imageKey] : [];
        const from = Number(button.dataset.imageIndex);
        const to = from + Number(button.dataset.imageDirection);
        moveArrayItem(list, from, to);
        current[imageKey] = list;
        renderImageEditorByKey(current, imageKey);
      });
    });
    container.querySelectorAll("[data-remove-image]").forEach((button) => {
      button.addEventListener("click", () => {
        saveCurrentAdminDraft();
        const current = products.find((item) => item.id === currentAdminProductId);
        if (!current) return;
        const list = Array.isArray(current[imageKey]) ? current[imageKey] : [];
        list.splice(Number(button.dataset.imageIndex), 1);
        current[imageKey] = list;
        renderImageEditorByKey(current, imageKey);
      });
    });
  }

  function renderImageEditorByKey(product, imageKey) {
    if (imageKey === "effectImages") {
      renderEffectImageEditor(product);
      return;
    }
    renderImageEditor(product);
  }

  function moveArrayItem(list, from, to) {
    if (to < 0 || to >= list.length || from === to) return;
    const [item] = list.splice(from, 1);
    list.splice(to, 0, item);
  }

  function renderVideoEditor(product) {
    const hasVideo = Boolean(product.video || (product.videoAsset && product.videoAsset.id));
    if (!hasVideo) {
      els.videoEditor.innerHTML = `<div class="empty-media">暂无视频，可上传本地视频，或在“视频链接”里填写链接。</div>`;
      return;
    }
    els.videoEditor.innerHTML = `
      <div class="video-edit-item">
        ${renderVideoResource(product)}
        <button class="link-button" type="button" data-remove-video>删除视频</button>
      </div>
    `;
    hydrateMediaVideos(els.videoEditor);
    const removeButton = els.videoEditor.querySelector("[data-remove-video]");
    if (removeButton) {
      removeButton.addEventListener("click", async () => {
        saveCurrentAdminDraft();
        const current = products.find((item) => item.id === currentAdminProductId);
        if (!current) return;
        if (current.videoAsset && current.videoAsset.id) await deleteMediaRecord(current.videoAsset.id);
        current.video = "";
        current.videoAsset = null;
        els.editVideo.value = "";
        renderVideoEditor(current);
      });
    }
  }

  async function uploadAdminVideo(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    saveCurrentAdminDraft();
    const product = products.find((item) => item.id === currentAdminProductId);
    if (!product) return;
    const playable = await validatePlayableVideo(file);
    if (!playable.ok) {
      event.target.value = "";
      showToast(playable.message);
      return;
    }
    if (product.videoAsset && product.videoAsset.id) await deleteMediaRecord(product.videoAsset.id);
    product.video = await uploadCloudMedia(file, file.name);
    product.videoAsset = null;
    els.editVideo.value = "";
    renderVideoEditor(product);
    event.target.value = "";
    showToast("视频已上传，记得点击“保存修改”。");
  }

  function validatePlayableVideo(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      const done = (result) => {
        URL.revokeObjectURL(url);
        resolve(result);
      };
      const timer = setTimeout(() => {
        done({ ok: false, message: "视频读取超时，请先转换成 -web.mp4 后再上传。" });
      }, 6000);
      video.preload = "metadata";
      video.muted = true;
      video.onloadedmetadata = () => {
        clearTimeout(timer);
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          done({ ok: true });
        } else {
          done({ ok: false, message: "这个视频在浏览器里只有声音没有画面，请先转换成 -web.mp4 后再上传。" });
        }
      };
      video.onerror = () => {
        clearTimeout(timer);
        done({ ok: false, message: "这个视频浏览器无法解码，请先转换成 -web.mp4 后再上传。" });
      };
      video.src = url;
    });
  }

  async function uploadAdminImages(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    saveCurrentAdminDraft();
    const product = products.find((item) => item.id === currentAdminProductId);
    if (!product) return;
    try {
      showToast("正在压缩图片...");
      const imageRefs = await Promise.all(files.map(storeCompressedImageFile));
      product.images.push(...imageRefs);
      renderImageEditor(product);
      showToast(`已上传 ${imageRefs.length} 张图片，清晰版已保存，记得点击“保存修改”。`);
    } catch (error) {
      showToast(`图片上传失败：${error.message}`);
    } finally {
      event.target.value = "";
    }
  }

  async function uploadAdminEffectImages(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    saveCurrentAdminDraft();
    const product = products.find((item) => item.id === currentAdminProductId);
    if (!product) return;
    if (product.category !== "展位类") {
      event.target.value = "";
      showToast("只有展位类产品可以上传效果图。");
      return;
    }
    try {
      showToast("正在压缩效果图...");
      const imageRefs = await Promise.all(files.map(storeCompressedImageFile));
      product.effectImages = product.effectImages || [];
      product.effectImages.push(...imageRefs);
      renderEffectImageEditor(product);
      showToast(`已上传 ${imageRefs.length} 张效果图，清晰版已保存，记得点击“保存修改”。`);
    } catch (error) {
      showToast(`效果图上传失败：${error.message}`);
    } finally {
      event.target.value = "";
    }
  }

  function readImageAsDataUrl(file) {
    return compressImageFile(file);
  }

  async function storeCompressedImageFile(file) {
    const dataUrl = await compressImageFile(file);
    return storeImageDataUrlAsMedia(dataUrl, file.name);
  }

  async function storeImageDataUrlAsMedia(dataUrl, fileName) {
    const blob = dataUrlToBlob(dataUrl);
    return uploadCloudMedia(blob, fileName || "image.jpg");
  }

  async function compressAllProductImages() {
    for (const product of products) {
      product.images = await compressImageList(product.images || []);
      product.effectImages = await compressImageList(product.effectImages || []);
    }
  }

  async function prepareProductsForPersist() {
    for (const product of products) {
      product.images = await prepareImageListForPersist(product.images || [], product.name || "product");
      product.effectImages = await prepareImageListForPersist(
        product.effectImages || [],
        `${product.name || "product"}-effect`
      );
    }
  }

  async function prepareImageListForPersist(images, label) {
    const prepared = [];
    for (let index = 0; index < images.length; index += 1) {
      prepared.push(await prepareImageForPersist(images[index], `${label}-${index + 1}`));
    }
    return prepared.filter(Boolean);
  }

  async function prepareImageForPersist(src, label) {
    if (!src || isImageAssetRef(src) || !isImageData(src)) return src;
    try {
      const compact = src.length >= imageCompressThreshold ? await compressImageDataUrl(src) : src;
      return await storeImageDataUrlAsMedia(compact, `${label}.jpg`);
    } catch (error) {
      throw new Error("图片无法保存到本地媒体库，请减少单次上传数量后重试。");
    }
  }

  function compressImageList(images) {
    return Promise.all(
      images.map((src) => {
        if (!isImageData(src) || src.length < imageCompressThreshold) return src;
        return compressImageDataUrl(src).catch(() => src);
      })
    );
  }

  async function compressImageFile(file) {
    if (!file.type || !file.type.startsWith("image/")) throw new Error("请选择图片文件");
    const dataUrl = await readFileAsDataUrl(file, "图片读取失败");
    return compressImageDataUrl(dataUrl);
  }

  function compressImageDataUrl(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, imageMaxWidth / image.width, imageMaxHeight / image.height);
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("图片压缩失败"));
          return;
        }
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(image, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", imageQuality);
        resolve(compressed.length < src.length ? compressed : src);
      };
      image.onerror = () => reject(new Error("图片读取失败"));
      image.src = src;
    });
  }

  function isImageData(src) {
    return typeof src === "string" && /^data:image\//i.test(src);
  }

  function readFileAsDataUrl(file, errorMessage) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error(errorMessage));
      reader.readAsDataURL(file);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const [meta, encoded] = String(dataUrl).split(",");
    const mime = (meta.match(/data:(.*?);base64/) || [])[1] || "image/jpeg";
    const binary = atob(encoded || "");
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return new Blob([bytes], { type: mime });
  }

  async function persistProducts() {
    try {
      const safeProducts = products.map((product) => ({
        ...product,
        video: isVideoData(product.video) ? "" : product.video,
      }));
      const response = await fetch("/api/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(safeProducts),
      });
      if (!response.ok) throw new Error(response.status === 401 ? "登录已过期，请重新登录。" : "云端保存失败。");
      cloudSnapshot = JSON.stringify(safeProducts);
      return true;
    } catch (error) {
      showToast(`保存失败：${error.message || "请检查网络后重试。"}`);
      return false;
    }
  }

  async function uploadCloudMedia(file, fileName) {
    const ext = ((String(fileName || "image.jpg").match(/\.([a-z0-9]{2,8})$/i) || [])[1] || "jpg").toLowerCase();
    const key = `${crypto.randomUUID().replace(/-/g, "")}.${ext}`;
    const contentType = file.type || (ext === "mp4" ? "video/mp4" : "application/octet-stream");
    const response = await fetch(`/api/media/${key}`, {
      method: "PUT",
      headers: { "Content-Type": contentType },
      credentials: "same-origin",
      body: file,
    });
    if (!response.ok) throw new Error(response.status === 401 ? "登录已过期，请重新登录。" : "媒体文件上传失败。");
    return (await response.json()).url;
  }

  async function getMediaRecord(id) {
    const response = await fetch(`/media/${encodeURIComponent(id)}`);
    if (!response.ok) return null;
    return { file: await response.blob() };
  }

  async function deleteMediaRecord(id) {
    if (!/^[A-Za-z0-9_-]{8,80}\.[A-Za-z0-9]{2,8}$/.test(String(id))) return;
    await fetch(`/api/media/${encodeURIComponent(id)}`, { method: "DELETE", credentials: "same-origin" });
  }

  async function importFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!adminUnlocked) {
      showToast("请先进入管理后台后再导入 Excel。");
      event.target.value = "";
      return;
    }
    try {
      showToast("正在读取导入文件...");
      const rows = file.name.toLowerCase().endsWith(".csv") ? await readCsv(file) : await readXlsx(file);
      const imported = normalizeRows(rows);
      if (!imported.length) throw new Error("没有识别到产品行");
      products = imported;
      currentAdminProductId = products[0] ? products[0].id : "";
      activeCategory = "全部";
      activeQuery = "";
      els.searchInput.value = "";
      els.sortSelect.value = "default";
      if (!(await persistProducts())) return;
      render();
      renderAdminList();
      loadAdminProduct(currentAdminProductId);
      showToast(`已导入 ${products.length} 个产品。图片、视频和宣传资料可在表格中用链接字段继续补充。`);
    } catch (error) {
      showToast(`导入失败：${error.message}`);
    } finally {
      event.target.value = "";
    }
  }

  async function readCsv(file) {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    return lines.map(parseCsvLine);
  }

  function parseCsvLine(line) {
    const result = [];
    let cell = "";
    let quoted = false;
    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      const next = line[i + 1];
      if (char === '"' && quoted && next === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = !quoted;
      } else if (char === "," && !quoted) {
        result.push(cell.trim());
        cell = "";
      } else {
        cell += char;
      }
    }
    result.push(cell.trim());
    return result;
  }

  async function readXlsx(file) {
    if (!("DecompressionStream" in window)) {
      throw new Error("当前浏览器不支持本地解析 XLSX，请使用新版 Chrome/Edge，或先另存为 CSV 导入。");
    }
    const buffer = await file.arrayBuffer();
    const entries = parseZip(buffer);
    const sharedText = await readZipText(entries, "xl/sharedStrings.xml");
    const shared = sharedText ? parseSharedStrings(sharedText) : [];
    const sheetName = Object.keys(entries).find((name) => /^xl\/worksheets\/sheet\d+\.xml$/.test(name));
    if (!sheetName) throw new Error("没有找到工作表");
    const sheetText = await readZipText(entries, sheetName);
    return parseSheet(sheetText, shared);
  }

  function parseZip(buffer) {
    const view = new DataView(buffer);
    let eocd = -1;
    for (let i = view.byteLength - 22; i >= Math.max(0, view.byteLength - 66000); i -= 1) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error("文件不是有效的 XLSX");
    const total = view.getUint16(eocd + 10, true);
    let offset = view.getUint32(eocd + 16, true);
    const entries = {};
    for (let i = 0; i < total; i += 1) {
      if (view.getUint32(offset, true) !== 0x02014b50) break;
      const method = view.getUint16(offset + 10, true);
      const compressedSize = view.getUint32(offset + 20, true);
      const uncompressedSize = view.getUint32(offset + 24, true);
      const nameLength = view.getUint16(offset + 28, true);
      const extraLength = view.getUint16(offset + 30, true);
      const commentLength = view.getUint16(offset + 32, true);
      const localOffset = view.getUint32(offset + 42, true);
      const nameBytes = new Uint8Array(buffer, offset + 46, nameLength);
      const name = new TextDecoder().decode(nameBytes);
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
      entries[name] = { buffer, dataOffset, compressedSize, uncompressedSize, method };
      offset += 46 + nameLength + extraLength + commentLength;
    }
    return entries;
  }

  async function readZipText(entries, name) {
    const entry = entries[name];
    if (!entry) return "";
    const bytes = new Uint8Array(entry.buffer, entry.dataOffset, entry.compressedSize);
    let data;
    if (entry.method === 0) {
      data = bytes;
    } else if (entry.method === 8) {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      data = new Uint8Array(await new Response(stream).arrayBuffer());
    } else {
      throw new Error("不支持的压缩格式");
    }
    return new TextDecoder("utf-8").decode(data);
  }

  function parseSharedStrings(xmlText) {
    const xml = new DOMParser().parseFromString(xmlText, "application/xml");
    return Array.from(xml.getElementsByTagName("si")).map((node) => node.textContent.trim());
  }

  function parseSheet(xmlText, shared) {
    const xml = new DOMParser().parseFromString(xmlText, "application/xml");
    return Array.from(xml.getElementsByTagName("row")).map((row) => {
      const cells = [];
      Array.from(row.getElementsByTagName("c")).forEach((cell) => {
        const ref = cell.getAttribute("r") || "";
        const col = colToIndex((ref.match(/[A-Z]+/) || [""])[0]);
        const type = cell.getAttribute("t");
        const v = cell.getElementsByTagName("v")[0];
        let value = v ? v.textContent : "";
        if (type === "s") value = shared[Number(value)] || "";
        if (type === "inlineStr") value = cell.textContent || "";
        cells[col] = value.trim();
      });
      return cells;
    });
  }

  function normalizeRows(rows) {
    const headerIndex = rows.findIndex((row) => row.some((cell) => /项目|产品名称|产品/.test(cell || "")));
    const header = rows[Math.max(0, headerIndex)];
    const map = buildHeaderMap(header || []);
    let lastType = "";
    return rows
      .slice(headerIndex >= 0 ? headerIndex + 1 : 1)
      .map((row, index) => {
        const name = pick(row, map.name, 2);
        if (!name) return null;
        const rawType = pick(row, map.type, 1);
        if (rawType) lastType = rawType;
        let benefitsCN = pick(row, map.benefitsCN, 6);
        let benefitsEN = pick(row, map.benefitsEN, 7);
        let sellingPoints = pick(row, map.sellingPoints, 8);
        let sellingPointsEN = pick(row, map.sellingPointsEN, -1);
        let boothConfig = pick(row, map.boothConfig, -1);
        let boothConfigEN = pick(row, map.boothConfigEN, -1);
        if (/^\d+(\.\d+)?$/.test(benefitsCN) && benefitsEN) {
          benefitsCN = benefitsEN;
          benefitsEN = sellingPoints;
          sellingPoints = "";
        }
        const base = {
          id: `import-${Date.now()}-${index}`,
          row: index + 1,
          no: pick(row, map.no, 0),
          name,
          nameEN: pick(row, map.nameEN, -1),
          type: rawType || lastType || "",
          typeEN: pick(row, map.typeEN, -1),
          quantity: pick(row, map.quantity, 3),
          priceCN: pick(row, map.priceCN, 4),
          priceUSD: pick(row, map.priceUSD, 5),
          hidden: parseHiddenFlag(pick(row, map.hidden, -1)),
          categoryEN: pick(row, map.categoryEN, -1),
          benefitsCN,
          benefitsEN,
          sellingPoints,
          sellingPointsEN,
          boothConfig,
          boothConfigEN,
          suitableCustomers: pick(row, map.suitableCustomers, -1),
          salesScript: pick(row, map.salesScript, -1),
          video: pick(row, map.video, -1),
          materials: pick(row, map.materials, -1),
          notes: pick(row, map.notes, -1),
          images: splitLinks(pick(row, map.images, -1)),
        };
        return normalizeProduct(base);
      })
      .filter(Boolean);
  }

  function buildHeaderMap(header) {
    const find = (patterns) => header.findIndex((cell) => patterns.some((pattern) => pattern.test(cell || "")));
    return {
      no: find([/序号/]),
      type: find([/^(?!.*(?:EN|英文|English|Product)).*(类型|分类)/i]),
      typeEN: find([/类型.*EN|产品类型.*EN|英文类型|Product Type/i]),
      name: find([/^(?!.*(?:EN|英文|English|Product)).*(项目|产品名称|产品)/i]),
      nameEN: find([/产品名称.*EN|名称.*EN|英文名称|Product Name/i]),
      categoryEN: find([/产品分类.*EN|分类.*EN|英文分类|Product Category/i]),
      quantity: find([/数量|名额|库存/]),
      hidden: find([/隐藏|前台隐藏|是否隐藏|Hidden/i]),
      priceCN: find([/国内价格|人民币|CNY|国内价/]),
      priceUSD: find([/海外价格|美元|USD|海外价/]),
      benefitsCN: find([/权益.*CN|产品权益-CN|中文权益/]),
      benefitsEN: find([/权益.*EN|产品权益-EN|英文权益/]),
      sellingPoints: find([/卖点.*CN|核心卖点.*CN|中文卖点|^(?!.*(?:EN|英文|English|Key|Selling)).*(卖点|核心卖点)/i]),
      sellingPointsEN: find([/卖点.*EN|核心卖点.*EN|英文卖点|Key Selling Points|Selling Points/i]),
      boothConfig: find([/展位配置.*CN|中文展位配置|Booth Setup CN|^(?!.*(?:EN|英文|English|Booth)).*展位配置/i]),
      boothConfigEN: find([/展位配置.*EN|Booth Setup|Booth Configuration/i]),
      suitableCustomers: find([/适合客户|客户/]),
      salesScript: find([/话术|销售话术/]),
      images: find([/图片|照片|主图/]),
      video: find([/视频/]),
      materials: find([/宣传资料|资料/]),
      notes: find([/注意|备注/]),
    };
  }

  function pick(row, mappedIndex, fallbackIndex) {
    const index = mappedIndex >= 0 ? mappedIndex : fallbackIndex;
    return index >= 0 && row[index] ? String(row[index]).trim() : "";
  }

  function parseHiddenFlag(value) {
    return /^(1|true|yes|y|隐藏|是)$/i.test(String(value || "").trim());
  }

  function normalizeProduct(product) {
    const category = product.category || inferCategory(product.type, product.name);
    const suitableCustomers = product.suitableCustomers || suitableByCategory(category);
    const benefitsCN = product.benefitsCN || "";
    const benefitsEN = product.benefitsEN || "";
    const rawSellingPoints = String(product.sellingPoints || "").trim();
    const hideSellingPoints = Boolean(product.hideSellingPoints);
    const sellingPoints = hideSellingPoints ? "" : rawSellingPoints && rawSellingPoints !== "-" ? rawSellingPoints : deriveCoreSellingPointsCN({ ...product, category, suitableCustomers, benefitsCN });
    const rawSellingPointsEN = String(product.sellingPointsEN || "").trim();
    const sellingPointsEN = hideSellingPoints
      ? ""
      : rawSellingPointsEN && rawSellingPointsEN !== "-"
        ? rawSellingPointsEN
        : deriveCoreSellingPointsEN({ ...product, category, suitableCustomers, benefitsCN, benefitsEN });
    const boothConfig =
      product.boothConfig || (category === "展位类" ? extractBoothSetup(benefitsCN, "zh") : "");
    const boothConfigEN =
      product.boothConfigEN || (category === "展位类" ? extractBoothSetup(benefitsCN, "en") : "");
    return {
      id: product.id || cryptoId(product.name),
      row: product.row || "",
      no: product.no || "",
      name: product.name || "未命名产品",
      nameEN: product.nameEN || "",
      type: product.type || category,
      typeEN: product.typeEN || "",
      category,
      categoryEN: product.categoryEN || "",
      salesGroup: product.salesGroup || inferSalesGroup({ ...product, category }),
      quantity: product.quantity || "",
      priceCN: product.priceCN || "",
      priceUSD: product.priceUSD || "",
      hidden: Boolean(product.hidden),
      hideSellingPoints: Boolean(product.hideSellingPoints),
      benefitsCN,
      benefitsEN,
      sellingPoints,
      sellingPointsEN,
      boothConfig,
      boothConfigEN,
      suitableCustomers,
      salesScript: product.salesScript || makeScript(product.name, category, sellingPoints || benefitsCN),
      images: Array.isArray(product.images) ? product.images.filter(Boolean) : splitLinks(product.images),
      effectImages: Array.isArray(product.effectImages) ? product.effectImages.filter(Boolean) : [],
      video: isVideoData(product.video) ? "" : product.video || "",
      videoAsset: product.videoAsset || null,
      materials: product.materials || "",
      notes: product.notes || inferNotes(benefitsCN, sellingPoints),
      customSections: Array.isArray(product.customSections) ? product.customSections : [],
      draft: Boolean(product.draft || (!product.priceCN && !product.priceUSD)),
    };
  }

  function deriveCoreSellingPointsCN(product) {
    const benefits = splitText(product.benefitsCN)
      .filter((item) => item && !/产品与广告图有出入|以实物为准/.test(item))
      .slice(0, 3);
    if (benefits.length) return benefits.join(" / ");
    return product.suitableCustomers || suitableByCategory(product.category);
  }

  function inferCategory(type, name) {
    const text = `${type || ""} ${name || ""}`;
    if (/DIY|定制/.test(text)) return "定制类";
    if (/展位|booth/i.test(text)) return "展位类";
    if (/冠名|黄金/.test(text)) return "冠名类";
    if (/广告|彩插|吊旗|巨幅|水牌|打印|开屏/.test(text)) return "广告类";
    if (/活动|论坛|茶歇/.test(text)) return "活动类";
    if (/门票|参会|Ticket/i.test(text)) return "门票/参会类";
    return "赞助类";
  }

  function suitableByCategory(category) {
    const map = {
      展位类: "适合希望拥有独立接待空间、现场展示产品与团队实力、需要高频商务洽谈的物流企业。",
      赞助类: "适合希望扩大现场可见度、强化品牌记忆并获得会后长尾传播的赞助型客户。",
      冠名类: "适合预算充足、希望建立大会级官方背书并抢占行业心智的品牌客户。",
      广告类: "适合希望用较清晰预算获得稳定曝光、引导展位到访或强化新品/航线/服务记忆的客户。",
      活动类: "适合希望绑定茶歇、论坛、接待等高互动场景，进行软性获客与关系经营的客户。",
      "门票/参会类": "适合以参会、陪同、洽谈权益为核心目标，预算敏感但重视现场人脉转化的客户。",
      定制类: "适合有特殊品牌传播目标、希望联合主办方做定制权益组合的客户。",
    };
    return map[category] || map.赞助类;
  }

  function makeScript(name, category, source) {
    const first = firstUseful(source, "这款产品能把品牌放到客户会反复经过、使用或交流的关键场景里。");
    return `推荐话术：这款“${name}”${suitableByCategory(category)}它的最大亮点是：${first} 我们可以把它作为品牌露出和现场获客的组合入口来推。`;
  }

  function inferNotes(benefits, selling) {
    return /产品与广告图有出入，以实物为准/.test(`${benefits} ${selling}`)
      ? "产品与广告图可能有出入，以现场实物和主办方最终确认为准。"
      : "具体物料尺寸、排期、露出位置和执行细节以合同及主办方最终确认为准。";
  }

  function deriveBoothInfo(product) {
    const text = `${product.name} ${product.benefitsCN}`;
    const benefitText = String(product.benefitsCN || "");
    const area = (text.match(/\d+\s*㎡/) || text.match(/\d+\s*\*\s*\d+\s*(?:m|米)?/i) || ["待确认"])[0];
    const config =
      currentLang === "en"
        ? product.boothConfigEN || extractBoothSetup(benefitText, "en")
        : product.boothConfig || extractBoothSetup(benefitText, "zh");
    if (currentLang === "en") {
      return {
        area: area === "待确认" ? "To be confirmed" : area.replace("㎡", " sqm"),
        location: /茶歇/.test(text) ? "Coffee break area" : /核心通道/.test(text) ? "Near the main aisle" : "Booth area",
        config,
        tickets: "See benefits for ticket details",
      };
    }
    return {
      area,
      location: /茶歇/.test(text) ? "茶歇区/会场外核心休息区域" : /核心通道/.test(text) ? "会场核心通道附近" : "会场展位区",
      config,
      tickets: splitText(text).find((line) => /门票|Ticket/i.test(line)) || "以产品权益为准",
    };
  }

  function extractBoothSetup(text, lang = currentLang) {
    const specs = [
      { zh: "洽谈桌", en: "meeting table", enPlural: "meeting tables", unit: "张" },
      { zh: "椅子", en: "chair", enPlural: "chairs", unit: "把" },
      { zh: "咨询台", en: "information counter", enPlural: "information counters", unit: "个" },
      { zh: "吧椅", en: "bar stool", enPlural: "bar stools", unit: "把" },
      { zh: "电视", en: "TV", enPlural: "TVs", unit: "个" },
    ];
    const items = specs
      .map((spec) => {
        const pattern = new RegExp(`${spec.zh}\\s*(\\d+)\\s*${spec.unit}`, "g");
        let total = 0;
        let match;
        while ((match = pattern.exec(text))) {
          total += Number(match[1] || 0);
        }
        return { ...spec, total };
      })
      .filter((item) => item.total > 0);

    if (!items.length) return lang === "en" ? "To be confirmed" : "待确认";
    if (lang === "en") {
      return items.map((item) => `${item.total} ${item.total > 1 ? item.enPlural : item.en}`).join(", ");
    }
    return items.map((item) => `${item.zh}${item.total}${item.unit}`).join("、");
  }

  function deriveSponsorInfo(product) {
    if (currentLang === "en") return deriveSponsorInfoEN(product);
    const text = `${product.name} ${product.benefitsCN} ${product.sellingPoints}`;
    return {
      position: pickLine(text, /主会场|签到|桌牌|桌布|背包|吊绳|文件袋|水|WiFi|行李|会刊|APP|屏/),
      channels: pickLine(text, /会刊|邮件|官方|APP|媒体|采访|线上|线下|传播/) || "现场露出 + 会后留存",
      logo: pickLine(text, /Logo|logo|二维码|画面|印刷|醒目|展示/) || "物料醒目位置展示",
      onsite: pickLine(text, /会议3天|全程|每桌|人手|现场|洽谈/) || "会议期间持续露出",
      media: pickLine(text, /会刊|邮件|采访|官方媒体|推广|传播/) || "可按权益配置媒体传播",
      guest: pickLine(text, /嘉宾|演讲|主持|颁奖|高层/) || "无固定嘉宾权益，可定制沟通",
      exclusive: /独家|仅一家|独占/.test(text) ? "独家或稀缺权益，需锁定档期" : "以主办方最终库存和排他说明为准",
    };
  }

  function deriveAdInfo(product) {
    if (currentLang === "en") return deriveAdInfoEN(product);
    const text = `${product.name} ${product.benefitsCN} ${product.sellingPoints}`;
    return {
      position: pickLine(text, /位置|会场|主通道|签到|屏|吊旗|巨幅|水牌|打印|APP/) || product.name,
      period: pickLine(text, /3天|三天|全程|周期|会前|会中|会后|循环/) || "以广告排期为准",
      size: pickLine(text, /\d+\s*[m米]\s*\*|尺寸|规格|㎡/) || "素材尺寸待主办方确认",
      scene: pickLine(text, /曝光|查询|打印|入场|洽谈|视觉|人流/) || "会议现场高频触达场景",
      material: pickLine(text, /素材|画面|Logo|logo|二维码|名片/) || "需提供品牌Logo、广告画面或宣传文案",
    };
  }

  function deriveActivityInfo(product) {
    if (currentLang === "en") return deriveActivityInfoEN(product);
    const text = `${product.name} ${product.benefitsCN} ${product.sellingPoints}`;
    return {
      scene: pickLine(text, /茶歇|论坛|活动|接机|休息|交流/) || product.name,
      process: pickLine(text, /流程|全程|每日|上下午|车程/) || "以现场执行方案为准",
      guest: pickLine(text, /嘉宾|参会者|客户|人流/) || "覆盖对应活动参与人群",
      execution: pickLine(text, /摆放|印刷|设置|配备|开放/) || "主办方按权益执行现场物料",
      promotion: pickLine(text, /宣传|Logo|曝光|邮件|会刊|官方/) || "现场曝光与宣传权益组合",
    };
  }

  function deriveSponsorInfoEN(product) {
    const name = productName(product);
    const exclusive = /独家|仅一家|独占/.test(`${product.benefitsCN} ${product.sellingPoints}`)
      ? "Exclusive or limited placement; subject to final confirmation"
      : "Subject to final availability and sponsor terms";
    return {
      position: `${name} placement in the relevant on-site sponsor touchpoint`,
      channels: "On-site exposure, event materials, and selected digital channels when included",
      logo: "Logo or brand message shown on the agreed sponsor material",
      onsite: "Visible during the conference period according to the product benefits",
      media: /会刊|邮件|采访|推广|官方/.test(`${product.benefitsCN} ${product.sellingPoints}`)
        ? "Includes media or guide exposure when listed in the benefits"
        : "Media exposure is subject to the listed benefits",
      guest: /嘉宾|演讲|主持|颁奖|高层/.test(`${product.benefitsCN} ${product.sellingPoints}`)
        ? "Guest or leadership exposure is included where stated"
        : "No fixed guest or speaking benefit unless separately agreed",
      exclusive,
    };
  }

  function deriveAdInfoEN(product) {
    return {
      position: `${productName(product)} placement`,
      period: /3天|三天|全程|whole|full/i.test(`${product.benefitsCN} ${product.benefitsEN}`) ? "Full conference period" : "Subject to the final media schedule",
      size: (String(product.benefitsCN).match(/\d+\s*[m米]\s*\*\s*\d+\s*[m米]?|\d+\s*㎡/) || ["Final size to be confirmed"])[0]
        .replace(/米/g, "m")
        .replace("㎡", " sqm"),
      scene: "High-traffic on-site exposure during the conference",
      material: "Brand logo, artwork, QR code, or ad copy as required by the organizer",
    };
  }

  function deriveActivityInfoEN(product) {
    return {
      scene: `${productName(product)} cooperation scene`,
      process: "Execution follows the final event plan",
      guest: "Covers attendees involved in the related event scene",
      execution: "Organizer supports the agreed on-site setup and materials",
      promotion: "On-site exposure and related promotional benefits as listed",
    };
  }

  function pickLine(text, pattern) {
    return splitText(text).find((line) => pattern.test(line)) || "";
  }

  function splitText(text) {
    if (!text) return [];
    return String(text)
      .split(/\s*\/\s*|\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function t(zh, en) {
    return currentLang === "zh" ? zh : en;
  }

  function groupLabel(group) {
    if (currentLang === "zh") return group || "";
    const map = {
      全部: "All",
      标准展位类: "Standard Booths",
      品牌展位类: "Brand Booths",
      茶歇展位类: "Coffee Break Booths",
      交洽会冠名: "Conference Naming",
      洽谈区赞助: "Meeting Area Sponsorships",
      "交洽会赞助-会议用品": "Conference Supplies Sponsorships",
      交洽会广告类: "Conference Advertising",
      定制类: "Custom Partnerships",
      展位类: "Booths",
      赞助类: "Sponsorships",
      冠名类: "Naming Rights",
      广告类: "Advertising",
      活动类: "Events",
      "门票/参会类": "Tickets",
    };
    return map[group] || group || "";
  }

  function productCategoryLabel(product) {
    if (currentLang === "en" && product.categoryEN) return product.categoryEN;
    return groupLabel(product.salesGroup || product.category);
  }

  function productTypeLabel(product) {
    if (currentLang === "en" && product.typeEN) return product.typeEN;
    return currentLang === "zh" ? product.type || "未分类" : groupLabel(product.salesGroup || product.type || product.category);
  }

  function productName(product) {
    if (currentLang === "zh") return product.name;
    if (product.nameEN) return product.nameEN;
    const exact = {
      标准展位1: "Standard Booth 1",
      标准展位2: "Standard Booth 2",
      标准展位3: "Standard Booth 3",
      "54㎡品牌展位": "54 sqm Brand Booth",
      "48㎡品牌展位": "48 sqm Brand Booth",
      "36㎡品牌展位": "36 sqm Brand Booth",
      "24㎡品牌展位": "24 sqm Brand Booth",
      "18㎡品牌展位": "18 sqm Brand Booth",
      "12㎡品牌展位": "12 sqm Brand Booth",
      "32㎡茶歇区展位": "32 sqm Coffee Break Area Booth",
      "6㎡茶歇区展位": "6 sqm Coffee Break Area Booth",
      黄金赞助: "Gold Sponsorship",
      APP赞助: "App Sponsorship",
      金牌洽谈桌: "Premium Meeting Table",
      一对一洽谈桌牌赞助: "One-on-One Meeting Table Card Sponsorship",
      一对一桌布赞助: "One-on-One Meeting Tablecloth Sponsorship",
      商务背包赞助: "Business Backpack Sponsorship",
      胸卡吊绳赞助: "Badge Lanyard Sponsorship",
      L型文件袋赞助: "L-Shaped Document Folder Sponsorship",
      订书器赞助: "Stapler Sponsorship",
      商务文件夹赞助: "Business Folder Sponsorship",
      会场WiFi赞助: "Venue WiFi Sponsorship",
      瓶装饮用水赞助: "Bottled Water Sponsorship",
      马克杯赞助: "Mug Sponsorship",
      会刊彩插: "Conference Guide Color Ad",
      四面屏广告赞助: "Four-Sided Screen Ad Sponsorship",
      行李寄存广告: "Luggage Storage Ad",
      日程水牌赞助: "Schedule Signage Sponsorship",
      接机赞助: "Airport Pickup Sponsorship",
      自助打印机赞助: "Self-Service Printer Sponsorship",
      茶歇区赞助: "Coffee Break Area Sponsorship",
      充电区广告: "Charging Area Ad",
      吊旗广告: "Hanging Banner Ad",
      巨幅广告: "Large-Format Wall Ad",
      DIY赞助: "Custom Sponsorship",
      自助宣传单区域: "Self-Service Flyer Area",
      APP开屏广告: "App Splash Screen Ad",
    };
    return exact[product.name] || product.name;
  }

  function inferSalesGroup(product) {
    const name = product.name || "";
    const type = product.type || "";
    if (/标准展位/.test(name) || /标准展位类/.test(type)) return "标准展位类";
    if (/品牌展位/.test(name) || /品牌展位类|备用产品/.test(type)) return "品牌展位类";
    if (/茶歇区展位|茶歇展位/.test(name + type)) return "茶歇展位类";
    if (/金牌洽谈桌|一对一洽谈桌牌|一对一桌布/.test(name)) return "洽谈区赞助";
    if (/商务背包|胸卡吊绳|L型文件袋|订书器|商务文件夹|WiFi|瓶装饮用水|马克杯/.test(name)) return "交洽会赞助-会议用品";
    if (/黄金赞助|APP赞助|钻石赞助|铂金赞助|金融合作伙伴/.test(name) || /交洽会冠名/.test(type)) return "交洽会冠名";
    if (/会刊彩插|四面屏|行李寄存|日程水牌|接机|自助打印机|茶歇区赞助|充电区|吊旗|巨幅|宣传单|开屏/.test(name)) return "交洽会广告类";
    if (/DIY|定制/.test(name + type)) return "定制类";
    return product.category || "定制类";
  }

  function splitLinks(text) {
    if (!text) return [];
    return String(text)
      .split(/\s*[,，;；]\s*|\s+/)
      .map((item) => item.trim())
      .filter((item) => /^https?:\/\//i.test(item) || /\.(png|jpe?g|webp|gif)$/i.test(item));
  }

  function firstUseful(text, fallback) {
    return splitText(text).find((item) => item && item !== "-") || fallback;
  }

  function getCoreSellingPoints(product) {
    if (currentLang === "en") return getCoreSellingPointsEN(product);
    const explicit = splitText(product.sellingPoints).filter((item) => item && item !== "-");
    if (explicit.length) return explicit.join(" / ");
    return deriveCoreSellingPointsCN(product);
  }

  function getCoreSellingPointsEN(product) {
    const explicit = splitText(product.sellingPointsEN).filter((item) => item && item !== "-");
    if (explicit.length) return explicit.join(" / ");
    return deriveCoreSellingPointsEN(product);
  }

  function deriveCoreSellingPointsEN(product) {
    const map = {
      黄金赞助:
        "High visibility in the main hall through four-sided screen rotation and backdrop logo exposure. / Official exposure across on-site visuals, websites, and event materials. / Includes a guide ad, material bag insert, executive interview, and targeted email promotion.",
      APP赞助:
        "Combines App homepage banner exposure with conference guide visibility. / Reaches attendees before, during, and after the event through high-frequency App traffic. / Photo wall branding connects the sponsor with event moments and attendee engagement.",
      金牌洽谈桌:
        "Locks in a fixed one-on-one meeting table, so partners can find the company easily. / Custom table card makes the brand visible in the meeting area. / A clear, cost-effective option for focused business meetings.",
      一对一洽谈桌牌赞助:
        "Keeps the sponsor in front of decision makers at every one-on-one meeting table. / Table cards can show key services, contact details, and QR codes for quick follow-up. / Exclusive placement creates high-frequency exposure during all meeting sessions.",
      一对一桌布赞助:
        "Places the sponsor directly in the core meeting scene throughout the event. / Tabletop logo and QR code exposure stays close to both meeting parties. / Combines on-site table exposure with a conference guide ad for longer recall.",
      商务背包赞助:
        "Turns each attendee into a mobile brand touchpoint across the venue, hotel, and airport. / A practical giveaway builds goodwill and keeps the brand visible after the event. / Includes guide ad exposure for both on-site and post-event reach.",
      胸卡吊绳赞助:
        "Badge and lanyard branding stays in the attendee's first line of sight. / Exclusive placement helps position the sponsor as a key event partner. / Creates a natural conversation starter during networking and meetings.",
      L型文件袋赞助:
        "A practical item used by every attendee to carry event materials. / Large logo placement gives strong visibility on-site and after the event. / The folder can stay in offices after the conference, extending brand recall.",
      订书器赞助:
        "A useful office item that keeps the brand visible after the event. / Logo and QR code exposure can support follow-up and lead generation. / A cost-efficient way to create long-term, repeated impressions.",
      商务文件夹赞助:
        "A practical meeting tool used for notes, business cards, and schedules. / Cover, paper, and pen branding keeps the sponsor present during business talks. / Helps the sponsor look prepared, professional, and easy to remember.",
      会场WiFi赞助:
        "Attendees actively see the sponsor name when connecting to venue WiFi. / Custom WiFi name and password can highlight the brand or key service. / On-site signage reinforces the online exposure.",
      瓶装饮用水赞助:
        "Water is a daily need in Bangkok, giving the sponsor natural, repeated exposure. / Branded water points act like high-traffic service spots. / Large distribution volume helps reach attendees across the venue.",
      马克杯赞助:
        "A practical gift that can stay with attendees after the event. / Repeated daily use extends brand visibility beyond the conference. / Suitable for sponsors seeking long-term recall through a useful item.",
      会刊彩插:
        "A full-page ad in the official conference guide, kept by attendees after the event. / Supports detailed company, service, contact, and QR code messaging. / Flexible placements fit different budget levels.",
      四面屏广告赞助:
        "Central screen placement captures attention from all directions in the main hall. / Repeated rotation during breaks creates strong brand recall. / A high-impact format that supports a modern, premium image.",
      行李寄存广告:
        "Reaches attendees at arrival and departure, two unavoidable touchpoints. / Combines screen exposure with branded luggage tags. / Repeated storage and pickup moments strengthen recall.",
      日程水牌赞助:
        "Connects the sponsor with a must-check schedule and venue information point. / Official reminder emails bring the sponsor in front of attendees before arrival. / Combines pre-event online exposure with on-site visibility.",
      接机赞助:
        "Creates a warm first impression during the airport-to-hotel journey. / Branded energy packs and transport exposure keep attention in a closed travel setting. / Business cards inside the pack support direct follow-up.",
      自助打印机赞助:
        "Places the sponsor at a key service point for one-on-one meeting schedules. / Printed meeting sheets carry the sponsor brand into the meeting area. / Staff support adds service-based brand exposure.",
      茶歇区赞助:
        "Links the sponsor with a high-traffic rest and networking area. / A booth plus branded cups and light-up table signs create repeated exposure. / Works well for soft engagement and relaxed lead conversations.",
      充电区广告:
        "Owns a practical service area that attendees visit repeatedly. / Branded backdrop and charging accessories build useful, positive exposure. / Staff can use the traffic to guide prospects to the booth.",
      吊旗广告:
        "Large overhead banners create strong visibility from a distance. / Multi-point placement helps cover key areas of the venue. / A premium format that signals brand scale and presence.",
      巨幅广告:
        "Large wall placement creates a landmark-level brand presence. / Full-event display builds repeated recognition. / Can guide interested attendees to the sponsor booth.",
    };
    if (map[product.name]) return map[product.name];
    if (/展位/.test(product.name)) {
      return "Provides a dedicated space for brand display and business meetings. / Helps the company show its team, services, and strengths on-site. / QR code exposure can guide visitors to the online store.";
    }
    const benefits = splitText(product.benefitsEN)
      .filter((item) => item && !/discrepancy|actual product/i.test(item))
      .slice(0, 3);
    return benefits.length ? benefits.join(" / ") : "Supports on-site brand exposure and business engagement during the conference.";
  }

  function displayNotes(product) {
    if (currentLang === "zh") return product.notes || "待补充";
    if (!product.notes) return "To be added.";
    if (/产品与广告图有出入|实物|最终确认|合同/.test(product.notes)) {
      return "Final materials, placement, schedule, and execution details are subject to the contract and the organizer's final confirmation.";
    }
    return "Final details are subject to the organizer's confirmation.";
  }

  function cleanNumber(text) {
    return String(text).replace(/^\s*\d+[、.]\s*/, "");
  }

  function countByCategory() {
    return getVisibleProducts().reduce((acc, item) => {
      const group = item.salesGroup || inferSalesGroup(item);
      acc[group] = (acc[group] || 0) + 1;
      return acc;
    }, {});
  }

  function searchableText(product) {
    return [
      product.name,
      productName(product),
      product.nameEN,
      product.type,
      product.typeEN,
      product.category,
      product.categoryEN,
      product.salesGroup,
      groupLabel(product.salesGroup),
      product.priceCN,
      product.priceUSD,
      product.benefitsCN,
      product.benefitsEN,
      product.sellingPoints,
      product.sellingPointsEN,
      product.boothConfig,
      product.boothConfigEN,
      getCoreSellingPointsEN(product),
      product.suitableCustomers,
      product.notes,
    ]
      .join(" ")
      .toLowerCase();
  }

  function formatPrice(value) {
    const num = numberValue(value);
    if (!num) return value ? `¥${value}` : t("待定", "TBD");
    return `¥${num.toLocaleString("zh-CN")}`;
  }

  function formatUsd(value) {
    const num = numberValue(value);
    if (!num) return value ? `$${value}` : t("待定", "TBD");
    return `$${num.toLocaleString("en-US")}`;
  }

  function displayPrice(product) {
    return currentLang === "zh" ? formatPrice(product.priceCN) : formatUsd(product.priceUSD);
  }

  function numberValue(value) {
    const match = String(value || "").replace(/,/g, "").match(/\d+(\.\d+)?/);
    return match ? Number(match[0]) : 0;
  }

  function colToIndex(col) {
    let index = 0;
    for (let i = 0; i < col.length; i += 1) index = index * 26 + col.charCodeAt(i) - 64;
    return index - 1;
  }

  function cryptoId(text) {
    return `p-${String(text || "product")
      .toLowerCase()
      .replace(/[^\w\u4e00-\u9fa5]+/g, "-")}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => els.toast.classList.remove("show"), 3200);
  }
})();
