import { CatalogPagination, useCatalogPagination } from '../components/ui/CatalogPagination';
import { LocalizedValue } from '../components/ui/LocalizedValue';
import { InterfaceText } from '../components/ui/InterfaceText';
import { ManagedImg, ManagedA } from '../components/ui/ManagedElements';
import { usePageMedia } from '../lib/pageMedia';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Link, Send, Facebook } from 'lucide-react';
import type { Language, BlogPost } from '../types';
import { useTextOverride } from '../context/TextOverrideContext';
import { blogCategories, blogCategoryKey, useCatalogBlogCategories } from '../lib/blogCategories';
import { loadPublishedArticles } from '../lib/db/hardCatalog';
import { WhatsAppIcon } from '../components/ui/WhatsAppIcon';
import { Badge } from '../components/ui/Badge';
import { SafeRichContent } from '../components/blog/SafeRichContent';
import { getPageTitle, updateDocumentTitle } from '../lib/pageTitles';
import { renderRichContentToHtml } from '../lib/blogUtils';
import { getLocalizedText } from '../lib/utils';
import { formatPublicationDate } from '../lib/publicDate';


export function BlogPage({ language, articleId }: { language: Language; articleId: string | null }) {
  const { propertyPlaceholderImage } = usePageMedia();
  const { translations } = useTextOverride();
  const copy = translations[language].blog;
  const ar = language === 'ar';
  const ArrowIcon = ar ? ArrowLeft : ArrowRight;
  const { categories: configured } = useCatalogBlogCategories();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [copiedArticle, setCopiedArticle] = useState<string>();
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    const controller = new AbortController();
    loadPublishedArticles(controller.signal).then((rows) => {
      if (controller.signal.aborted) return;
      setPosts(rows.map(({ content }) => content).filter((post) => (post.status || 'published') === 'published'));
      setStatus('ready');
    }).catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, []);
  const article = articleId ? posts.find((post) => post.id === articleId || getLocalizedText(post.slug, language) === articleId) : undefined;
  useEffect(() => {
    updateDocumentTitle(getPageTitle({
      page: 'blog', language,
      articleTitle: article ? { ar: getLocalizedText(article.title, 'ar'), en: getLocalizedText(article.title, 'en') } : null,
    }));
  }, [article, language]);

  const categories = [{ key: 'all', label: { ar: 'الكل', en: 'All' } }, ...blogCategories(posts, configured)];
  const visible = posts.filter((post) => activeCategory === 'all' || blogCategoryKey(post) === activeCategory);
  const pagination = useCatalogPagination(visible, activeCategory);
  const href = (post: BlogPost) => '/realestate/blog/' + encodeURIComponent(post.id);
  const label = (post: BlogPost) => categories.find((item) => item.key === blogCategoryKey(post))?.label[language] || getLocalizedText(post.category, language);
  function articlePreview(post: BlogPost) {
    const content = getLocalizedText(post.content, language).trim().slice(0, 1800);
    if (!content) return getLocalizedText(post.excerpt, language);
    const html = renderRichContentToHtml(content);
    const document = new DOMParser().parseFromString(html.replace(/<\/(p|div|h[1-6]|li)>|<br\s*\/?>/gi, '$& '), 'text/html');
    return document.body.textContent?.trim() || getLocalizedText(post.excerpt, language);
  }
  const date = (post: BlogPost) => formatPublicationDate(post.date || post.publishedAt, language);

  const shareUrl = article ? new URL(href(article), window.location.origin).href : '';
  const shareButton = "inline-flex size-10 items-center justify-center rounded-full text-white hover:brightness-110 focus-visible:ring-2 focus-visible:ring-blue-600";
  const shareLabel = (post: BlogPost) => getLocalizedText(post.title, language) + ' ' + shareUrl;

  return <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
    {articleId && <a href="/realestate/blog" className="inline-block font-semibold text-blue-700 hover:underline">{ar ? <InterfaceText id="realestate.BlogPage.kf9mpyv" source="العودة إلى المدونة" /> : <InterfaceText id="realestate.BlogPage.k11o4pv0" source="Back to the blog" />}</a>}
    {status === 'loading' && <p role="status">{ar ? <InterfaceText id="realestate.BlogPage.k1mhc050" source="جارٍ تحميل المقالات…" /> : <InterfaceText id="realestate.BlogPage.k1qdushk" source="Loading articles…" />}</p>}
    {status === 'error' && <p role="alert">{ar ? <InterfaceText id="realestate.BlogPage.kmhvl4m" source="تعذّر تحميل المقالات. أعد تحميل الصفحة للمحاولة مرة أخرى." /> : <InterfaceText id="realestate.BlogPage.ksvhxkd" source="Could not load articles. Reload the page to try again." />}</p>}
    {articleId ? article ? <article className="mx-auto max-w-4xl space-y-5">
      <Badge variant="primary"><LocalizedValue value={label(article)} /></Badge>
      <h1 className="text-3xl font-extrabold text-black sm:text-4xl"><LocalizedValue value={getLocalizedText(article.title, language)} /></h1>
      <p className="text-sm text-slate-600"><LocalizedValue value={date(article)} /></p>
      <ManagedImg copyScope="realestate.BlogPage" src={article.image || propertyPlaceholderImage} alt={getLocalizedText(article.title, language)} className="aspect-video w-full rounded-2xl object-cover" />
      <p className="text-lg text-black"><LocalizedValue value={getLocalizedText(article.excerpt, language)} /></p>
      <div role="group" className="flex flex-wrap items-center gap-2" aria-label={ar ? 'مشاركة المقال' : 'Share article'}>
        <a aria-label={ar ? 'فيسبوك' : 'Facebook'} className={shareButton + " bg-[#1877F2]"} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer">
          <Facebook className="size-4" aria-hidden="true" />
        </a>
        <a aria-label={ar ? 'واتساب' : 'WhatsApp'} className={shareButton + " bg-emerald-700"}
          href={`https://wa.me/?text=${encodeURIComponent(shareLabel(article))}`} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon className="size-4" aria-hidden="true" />
        </a>
        <a className={shareButton + " bg-black"}
          href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(getLocalizedText(article.title, language))}`}
          target="_blank" rel="noopener noreferrer" aria-label={ar ? 'مشاركة عبر إكس' : 'Share on X'}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.5L5.4 22H2.3l7.3-8.4L1.8 2h6.5l4.5 6.9L18.9 2ZM17.8 20h1.8L7.3 3.9H5.4L17.8 20Z" /></svg></a>
        <a aria-label={ar ? 'تيليجرام' : 'Telegram'} className={shareButton + " bg-[#0879B4]"} href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(getLocalizedText(article.title, language))}`} target="_blank" rel="noopener noreferrer">
          <Send className="size-4" aria-hidden="true" />
        </a>
        <button type="button" aria-label={ar ? 'نسخ الرابط' : 'Copy link'} className={shareButton + " bg-slate-700"}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(shareUrl);
              setCopiedArticle(article.id);
            } catch { setCopiedArticle(undefined); }
          }}>
          <Link className="size-4" aria-hidden="true" />
        </button>
        {copiedArticle === article.id && <span role="status" className="text-sm text-slate-600">{ar ? 'تم النسخ' : 'Copied'}</span>}
      </div>
      <SafeRichContent className="text-black! prose-headings:text-black! prose-strong:text-black!" content={getLocalizedText(article.content, language)} dir={ar ? 'rtl' : 'ltr'} />
    </article> : status === 'ready' && <h1>{ar ? <InterfaceText id="realestate.BlogPage.kyewd5c" source="المقال غير متاح" /> : <InterfaceText id="realestate.BlogPage.k14so4sv" source="Article unavailable" />}</h1> : <>
      <div className="max-w-3xl space-y-3">
        <h1 className="text-3xl font-extrabold text-black sm:text-4xl"><LocalizedValue value={copy.pageTitle} /></h1>
        <p className="text-sm text-slate-600 sm:text-base"><LocalizedValue value={copy.pageSubtitle} /></p>
      </div>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => <button key={category.key} type="button" onClick={() => setActiveCategory(category.key)}
          aria-pressed={activeCategory === category.key}
          className={`rounded-xl border px-4 py-2 text-sm font-semibold ${activeCategory === category.key ? 'bg-blue-700 text-white' : 'bg-white text-slate-700'}`}>
          <LocalizedValue value={category.label[language]} />
        </button>)}
      </div>
      {status === 'ready' && !visible.length && <p role="status">{ar ? <InterfaceText id="realestate.BlogPage.k1jpf9qh" source="لا توجد مقالات منشورة في هذا التصنيف." /> : <InterfaceText id="realestate.BlogPage.k50ge4g" source="No published articles in this category." />}</p>}
      <div id="article-results" tabIndex={-1} className="grid scroll-mt-32 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pagination.items.map((post) => <article key={post.id} className="flex flex-col overflow-hidden rounded-3xl border bg-white shadow-sm">
          <ManagedA copyScope="realestate.BlogPage" href={href(post)} aria-label={getLocalizedText(post.title, language)} className="relative block">
            <ManagedImg copyScope="realestate.BlogPage" src={post.image || propertyPlaceholderImage} alt="" className="aspect-16/10 w-full object-cover" loading="lazy" />
            <div className="absolute start-3 top-3"><Badge variant="gradient"><LocalizedValue value={label(post)} /></Badge></div>
          </ManagedA>
          <div className="flex grow flex-col gap-3 p-6">
            <p className="text-xs text-slate-600"><LocalizedValue value={date(post)} /></p>
            <h2 className="text-lg font-bold"><a href={href(post)} className="hover:text-blue-700"><LocalizedValue value={getLocalizedText(post.title, language)} /></a></h2>
            <p className="line-clamp-5 text-sm text-slate-600"><LocalizedValue value={articlePreview(post)} /></p>
            <a href={href(post)} className="mt-auto inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
              <LocalizedValue value={copy.readArticle} /><ArrowIcon className="size-4" aria-hidden="true" />
            </a>
          </div>
        </article>)}
      </div>
      <CatalogPagination {...pagination} language={language} resultsId="article-results" />
    </>}
  </div>;
}
